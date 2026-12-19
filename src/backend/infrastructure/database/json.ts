import {
    Course,
    CourseID,
    Day,
    MentorLesson,
    MentorLessonID,
    Project,
    ProjectID,
    ProjectOverview,
    Student,
    StudentGroup,
    StudentGroupID, StudentGroupReturnType,
    StudentID,
    Teacher,
    TeacherID
} from "../../../shared/types";
import Database from "./interface";
import {existsSync, mkdirSync, readdir, readFile, unlink, writeFile} from "node:fs";
import Mutex from "../files/Mutex";
import {app} from "electron";
import {StoredProject} from "../../shared/internal_types";
import parseJSON from "../../shared/parseJSON";
import getSharedMentorLesson from "../../../shared/getSharedMentorLesson";
import getHighestID from "../../shared/getHighestID";

export default class JSONDatabase implements Database {
    private path: string;
    private mutex: Mutex;

    constructor() {
        this.path = `${app.getPath("userData")}/db_json_data`;
        this.mutex = new Mutex();

        if (!existsSync(this.path)) {
            mkdirSync(this.path, {recursive: true});
        }
    }

    private getPath(id: ProjectID): string {
        return `${this.path}/${makeFileName(id)}`;
    }

    private async readProject(id: ProjectID): Promise<StoredProject | undefined> {
        return new Promise<StoredProject | undefined>(resolve => {
            readFile(this.getPath(id), (err, data) => {
                if (err) {
                    if (err.code == "ENOENT") {
                        console.log("Did not find the requested project!");
                        resolve(undefined);
                        return;
                    }
                    console.error(`Error while reading saved project: ${err}`);
                    resolve(undefined);
                    return;
                }

                resolve(parseJSON<StoredProject>(data.toString()));
            })
        });
    }
    private async hasSavedProject(id: ProjectID): Promise<boolean> {
        return new Promise<boolean>(resolve => {
            try {
                const exists = existsSync(this.getPath(id));
                resolve(exists);
            } catch (e) {
                console.error(`Encountered error while checking if has saved project: ${e}`);
                resolve(false);
            }
        })
    }
    private async writeProject(id: ProjectID, proj: StoredProject): Promise<void> {
        proj.lastEdit = Date.now();
        return new Promise<void>((resolve, reject) => {
            writeFile(this.getPath(id), JSON.stringify(proj), err => {
                if (err) {
                    console.error(`Error while writing project: ${err}`);
                    reject(err);
                    return;
                }
                resolve();
            });
        });
    }

    async createProject(identifier: ProjectID, name: string): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(identifier));
        if (await this.hasSavedProject(identifier)) {
            close();
            return false;
        }
        try {
            await this.writeProject(identifier, {
                name: name,
                dataVersion: 1,
                courses: [],
                mentorLessons: [],
                students: [],
                teachers: [],
                studentGroups: [],
                lastEdit: Date.now(),
                archived: false
            });
            close();
            return true;
        } catch (e) {
            close();
            console.error(`Failed to create project ${identifier}: ${e}`);
            return false;
        }
    };

    async createStudent(project: ProjectID, name: string, surname: string, grade: string): Promise<StudentID | undefined> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            close();
            return undefined;
        }

        const proj = await this.readProject(project);
        if (!proj) {
            close();
            return undefined;
        }
        if (proj.archived) {
            console.info(`Did not create student in project ${project} as it is archived!`);
            close();
            return undefined;
        }

        const highestID = getHighestID(proj.students, (s) => s.id);

        proj.students.push({
            grade: grade,
            id: highestID + 1,
            mentorLessonId: -1,
            name: name,
            surname: surname
        });
        await this.writeProject(project, proj);

        close();
        return highestID + 1;
    };

    async createTeacher(project: ProjectID, surname: string, name?: string, shorthand?: string): Promise<TeacherID | undefined> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            close();
            return undefined;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            close();
            return undefined;
        }
        if (proj.archived) {
            console.info(`Did not create teacher in project ${project} as it is archived!`);
            close();
            return undefined;
        }

        const highestID = getHighestID(proj.teachers, (e) => e.id);

        proj.teachers.push({
            id: highestID + 1,
            name: name ?? "",
            shorthand: shorthand ?? "",
            surname: surname,
        });
        await this.writeProject(project, proj);

        close();
        return highestID + 1;
    };

    async createMentorLesson(project: ProjectID, day: Day, lesson: number, teacher: TeacherID, grade: string, initiallyAllocatedStudentIDs: StudentID[]): Promise<MentorLessonID | undefined> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            close();
            return undefined;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            close();
            return undefined;
        }
        if (proj.archived) {
            console.info(`Did not create mentor lesson in project ${project} as it is archived!`);
            close();
            return undefined;
        }

        const highestID = getHighestID(proj.mentorLessons, (e) => e.id);

        proj.mentorLessons.push({
            id: highestID + 1,
            day: day,
            grade: grade,
            lesson: lesson,
            teacherId: teacher,
        });

        for (const sID of initiallyAllocatedStudentIDs) {
            const student = proj.students.find(s => s.id == sID);
            if (!student) {
                close();
                console.info("Aborted creation of mentor lesson as one of the initially allocated students is invalid!");
                return undefined;
            }
            student.mentorLessonId = highestID + 1;
        }

        for (const sID of initiallyAllocatedStudentIDs) {
            const groupMemberships = (proj.studentGroups ?? []).filter(sg => sg.studentIDs.findIndex(s => s == sID) != -1);
            if (groupMemberships.length == 0) {
                continue;
            }

            for (const group of groupMemberships) {
                const members = group.studentIDs.map(stID => proj.students.find(s => s.id == stID));
                if (members.findIndex(m => m == undefined) != -1) {
                    console.warn(`Failed to get all students for student group ${group.id} in the database and thus aborted creating mentor lesson.`);
                    close();
                    return undefined;
                }
                const mlID = getSharedMentorLesson(members as Student[]);
                if (mlID != highestID + 1) {
                    console.info("Aborted mentor lesson creation because one of the initially allocated students belongs to a student group that would not be fully allocated to this mentor lesson, resulting in the group being split.");
                    close();
                    return undefined;
                }
            }
        }

        await this.writeProject(project, proj);

        close();
        return highestID + 1;
    }

    async createCourse(project: ProjectID, teacher: TeacherID, grade: string, name: string): Promise<CourseID | undefined> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            close();
            return undefined;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            close();
            return undefined;
        }
        if (proj.archived) {
            console.info(`Did not create course in project ${project} as it is archived!`);
            close();
            return undefined;
        }

        const highestID = getHighestID(proj.courses, (e) => e.id);

        proj.courses.push({
            id: highestID + 1,
            teacher: teacher,
            grade: grade,
            name: name,
            students: [],

        });
        await this.writeProject(project, proj);

        close()
        return highestID + 1;
    }

    async createStudentGroup(project: ProjectID, studentIDs?: StudentID[]): Promise<StudentGroupReturnType | undefined> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            close();
            return undefined;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            close();
            return undefined;
        }
        if (proj.archived) {
            console.info(`Did not create student group in project ${project} as it is archived!`);
            close();
            return undefined;
        }

        if (!proj.studentGroups) {
            proj.studentGroups = [];
        }

        if (!studentIDs) {
            studentIDs = [];
        }

        const sharedMentorLessonID = getSharedMentorLesson(proj.students.filter(s => studentIDs.findIndex(sID => sID == s.id) != -1));

        const members: Student[] = [];

        for (const sID of studentIDs) {
            const student = proj.students.find(s => s.id == sID);
            if (!student) {
                console.info("Aborted creation of student group as one of the initially added students is invalid!");
                close();
                return undefined;
            }
            if (!sharedMentorLessonID) {
                student.mentorLessonId = -1;
            }
            members.push(student);
        }


        const highestID = getHighestID(proj.studentGroups, (e) => e.id);

        const group = {
            id: highestID + 1,
            studentIDs: studentIDs ?? [],
        }

        proj.studentGroups.push(group);
        await this.writeProject(project, proj);

        close()
        return {
            studentGroup: group,
            studentGroupID: highestID + 1,
            studentGroupMembers: members
        };
    }

    async allocateStudent(project: ProjectID, lesson: MentorLessonID, student: StudentID): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            close();
            return false;
        }
        if (proj.archived) {
            console.info(`Did not allocate student in project ${project} as it is archived!`);
            close();
            return false;
        }

        const studentIndex = proj.students.findIndex(i => i.id == student);
        proj.students[studentIndex].mentorLessonId = lesson;

        await this.writeProject(project, proj);

        close();
        return true;
    };

    async allocateStudents(project: ProjectID, lesson: MentorLessonID, students: StudentID[]): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            close();
            return false;
        }
        if (proj.archived) {
            console.info(`Did not allocate students in project ${project} as it is archived!`);
            close();
            return false;
        }

        const shouldBeChanged = (sID: StudentID): boolean => {
            for (const s of students) {
                if (sID == s) {
                    return true;
                }
            }
            return false;
        }

        for (const s of proj.students) {
            if (shouldBeChanged(s.id)) {
                s.mentorLessonId = lesson;
            }
        }

        await this.writeProject(project, proj);

        close();
        return true;
    };

    async getProjects(): Promise<ProjectOverview[]> {
        let files: string[];
        try {
            files = await listFilesInDirectory(this.path, "json");
        } catch {
            return [];
        }
        if (!files || files.length == 0) {
            return [];
        }

        const getProjectOverview = async (prID: ProjectID): Promise<ProjectOverview | undefined> => {
            const close = await this.mutex.blockFile(this.getPath(prID));
            const p = await this.readProject(prID);
            close();
            if (!p) {
                return undefined;
            }

            return {
                id: prID,
                name: p.name,
                coursesCount: p.courses.length,
                mentorLessonsCount: p.mentorLessons.length,
                studentsCount: p.students.length,
                teachersCount: p.teachers.length,
                studentGroupsCount: (p.studentGroups ?? []).length,
                lastEditDate: new Date(p.lastEdit),
                unallocatedStudentsCount: ((): number => {
                    let unalloc = 0;
                    for (const s of p.students) {
                        if (s.mentorLessonId < 1) {
                            unalloc++;
                        }
                    }
                    return unalloc;
                })(),
                archived: p.archived ?? false,
            }
        }

        const projectsWG: Promise<ProjectOverview | undefined>[] = [];


        for (const file of files) {
            projectsWG.push(getProjectOverview(makeID(file)));
        }

        return (await Promise.all(projectsWG)).filter(p => p != undefined);
    }

    async getProject(id: ProjectID): Promise<Project | undefined> {
        const close = await this.mutex.blockFile(this.getPath(id));
        if (!await this.hasSavedProject(id)) {
            close();
            return undefined;
        }
        const proj = await this.readProject(id);
        close();
        if (!proj) {
            return undefined;
        }

        return {
            ...proj,
            studentGroups: proj.studentGroups ?? [],
            archived: proj.archived ?? false,
            id: id,
            lastEdit: new Date(proj.lastEdit),
        }
    }

    async getStudents(id: ProjectID): Promise<Student[]> {
        const close = await this.mutex.blockFile(this.getPath(id));
        if (!await this.hasSavedProject(id)) {
            close()
            return [];
        }
        const proj = await this.readProject(id);
        close();
        if (!proj) {
            return [];
        }

        return proj.students;
    }

    async getTeachers(id: ProjectID): Promise<Teacher[]> {
        const close = await this.mutex.blockFile(this.getPath(id));
        if (!await this.hasSavedProject(id)) {
            close();
            return [];
        }
        const proj = await this.readProject(id);
        close();
        if (!proj) {
            return [];
        }

        return proj.teachers;
    }

    async getCourses(id: ProjectID): Promise<Course[]> {
        const close = await this.mutex.blockFile(this.getPath(id));
        if (!await this.hasSavedProject(id)) {
            close();
            return [];
        }
        const proj = await this.readProject(id);
        close();
        if (!proj) {
            return [];
        }

        return proj.courses;
    }

    async getMentorLessons(id: ProjectID): Promise<MentorLesson[]> {
        const close = await this.mutex.blockFile(this.getPath(id));
        if (!await this.hasSavedProject(id)) {
            close();
            return [];
        }
        const proj = await this.readProject(id);
        close();
        if (!proj) {
            return [];
        }

        return proj.mentorLessons;
    }

    async getStudentGroups(project: ProjectID): Promise<StudentGroup[]> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            close();
            return [];
        }
        const proj = await this.readProject(project);
        close();
        if (!proj) {
            return [];
        }

        return proj.studentGroups ?? [];
    }

    async editProjectName(project: ProjectID, name: string): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return false;
        }
        if (proj.archived) {
            console.info(`Did not edit project name of project ${project} as it is archived!`);
            close();
            return false;
        }

        proj.name = name;

        await this.writeProject(project, proj);
        close();
        return true;
    }


    async changeProjectArchiveStatus(project: ProjectID, result: boolean): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }

        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return false;
        }

        proj.archived = result;

        await this.writeProject(project, proj);
        close();
        return true;
    }

    async editStudent(project: ProjectID, student: StudentID, name?: string, surname?: string, grade?: string): Promise<Student | undefined> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return undefined;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return undefined;
        }

        if (proj.archived) {
            console.info(`Did not edit student in project ${project} as it is archived!`);
            close();
            return undefined;
        }

        const i = proj.students.findIndex(i => i.id == student);
        if (i < 0) {
            console.log(`Did not find student with ID ${student} to edit!`);
            close();
            return undefined;
        }
        const s = proj.students[i];
        if (name) {
            s.name = name;
        }
        if (surname) {
            s.surname = surname;
        }
        if (grade) {
            s.grade = grade;
        }

        await this.writeProject(project, proj);
        close();
        return s;
    }

    async editTeacher(project: ProjectID, teacher: TeacherID, surname?: string, name?: string, shorthand?: string): Promise<Teacher | undefined> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return undefined;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return undefined;
        }

        if (proj.archived) {
            console.info(`Did not edit teacher in project ${project} as it is archived!`);
            close();
            return undefined;
        }

        const i = proj.teachers.findIndex(i => i.id == teacher);
        if (i < 0) {
            console.log(`Did not find teacher with ID ${teacher} to edit!`);
            close();
            return undefined;
        }
        const t = proj.teachers[i];
        if (name) {
            t.name = name;
        }
        if (surname) {
            t.surname = surname;
        }
        if (shorthand) {
            t.shorthand = shorthand;
        }

        await this.writeProject(project, proj);
        close();
        return t;
    }

    async editMentorLesson(project: ProjectID, mentorLesson: MentorLessonID, day?: Day, lesson?: number, teacher?: TeacherID, grade?: string): Promise<MentorLesson | undefined> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return undefined;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return undefined;
        }

        if (proj.archived) {
            console.info(`Did not edit mentor lesson in project ${project} as it is archived!`);
            close();
            return undefined;
        }

        const i = proj.mentorLessons.findIndex(i => i.id == mentorLesson);
        if (i < 0) {
            console.log(`Did not find mentor lesson with ID ${mentorLesson} to edit!`);
            return undefined;
        }
        const m = proj.mentorLessons[i];
        if (day) {
            m.day = day;
        }
        if (lesson) {
            m.lesson = lesson;
        }
        if (teacher) {
            m.teacherId = teacher;
        }
        if (grade) {
            m.grade = grade;
        }

        await this.writeProject(project, proj);
        close();
        return m;
    }

    async editCourse(project: ProjectID, course: CourseID, teacher?: TeacherID, grade?: string, name?: string): Promise<Course | undefined> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return undefined;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return undefined;
        }

        if (proj.archived) {
            console.info(`Did not edit courses in project ${project} as it is archived!`);
            close();
            return undefined;
        }

        const i = proj.courses.findIndex(i => i.id == course);
        if (i < 0) {
            console.log(`Did not find course with ID ${course} to edit!`);
            close();
            return undefined;
        }
        const c = proj.courses[i];
        if (name) {
            c.name = name;
        }
        if (teacher) {
            c.teacher = teacher;
        }
        if (grade) {
            c.grade = grade;
        }

        await this.writeProject(project, proj);
        close();
        return c;
    }

    async editStudentGroup(project: ProjectID, group: StudentGroupID, addStudents?: StudentID[], removeStudents?: StudentID[]): Promise<StudentGroupReturnType | undefined> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return undefined;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return undefined;
        }

        if (proj.archived) {
            console.info(`Did not edit student group in project ${project} as it is archived!`);
            close();
            return undefined;
        }

        const i = (proj.studentGroups ?? []).findIndex(i => i.id == group);
        if (i < 0) {
            console.log(`Did not find student group with ID ${group} to edit!`);
            close();
            return undefined;
        }
        const studentGroup = proj.studentGroups[i];
        const members = new Set<StudentID>(studentGroup.studentIDs);
        const mappedStudents = new Map<StudentID, Student>(proj.students.map(s => [s.id, s]));

        const sharedMentorLessonID = getSharedMentorLesson(proj.students.filter(s => studentGroup.studentIDs.findIndex(sID => sID == s.id) != -1));

        if (!sharedMentorLessonID) {
            console.error(`Student group ${group} does not have a shared mentor lesson!`);
            return undefined;
        }

        for (const s of addStudents ?? []) {
            members.add(s);

            const student = mappedStudents.get(s);
            if (!student) {
                console.info(`Tried to add student ${s} to student group ${group} while the former does not exist!`);
                close();
                return undefined;
            }
            if (student.mentorLessonId != -1 && student.mentorLessonId != sharedMentorLessonID) {
                student.mentorLessonId = -1;
            }
        }
        for (const s of removeStudents ?? []) {
            members.delete(s);
        }

        const studentMembers: Student[] = [];
        const invalidMembers: Set<StudentID> = new Set<StudentID>();

        for (const sID of proj.studentGroups[i].studentIDs) {
            const student = mappedStudents.get(sID);
            if (student) {
                studentMembers.push(student);
            } else {
                invalidMembers.add(sID);
            }
        }

        proj.studentGroups[i].studentIDs = Array.from(members).filter(s => !invalidMembers.has(s));

        await this.writeProject(project, proj);
        close();

        return {
            studentGroup: proj.studentGroups[i],
            studentGroupID: group,
            studentGroupMembers: studentMembers
        };
    }

    async deleteProject(project: ProjectID): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }
        return new Promise<boolean>(resolve => {
            unlink(this.getPath(project), err => {
               if (err) {
                   console.error(`Encountered error while deleting project ${project}: ${err}`);
                   close();
                   resolve(false);
                   return;
               }
               close();
               resolve(true);
            });
        });
    }


    async deleteStudent(project: ProjectID, student: StudentID): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return false;
        }

        if (proj.archived) {
            console.info(`Did not delete student in project ${project} as it is archived!`);
            close();
            return false;
        }

        proj.students = proj.students.filter(i => i.id != student);

        for (const course of proj.courses) {
            course.students = course.students.filter(sID => sID != student);
        }

        await this.writeProject(project, proj);
        close();
        return true;
    }

    async deleteTeacher(project: ProjectID, teacher: TeacherID): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return false;
        }

        if (proj.archived) {
            console.info(`Did not delete teacher in project ${project} as it is archived!`);
            close();
            return false;
        }

        proj.teachers = proj.teachers.filter(i => i.id != teacher);
        for (const ml of proj.mentorLessons) {
            if (ml.teacherId == teacher) {
                ml.teacherId = -1;
            }
        }

        for (const course of proj.courses) {
            if (course.teacher == teacher) {
                course.teacher = -1;
            }
        }

        await this.writeProject(project, proj);
        close();
        return true;
    }

    async deleteCourse(project: ProjectID, course: CourseID): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return false;
        }
        if (proj.archived) {
            console.info(`Did not delete course in project ${project} as it is archived!`);
            close();
            return false;
        }

        proj.courses = proj.courses.filter(i => i.id != course);
        await this.writeProject(project, proj);
        close();
        return true;
    }

    async deleteMentorLesson(project: ProjectID, mentorLesson: MentorLessonID): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return false;
        }
        if (proj.archived) {
            console.info(`Did not delete mentor lesson in project ${project} as it is archived!`);
            close();
            return false;
        }

        proj.mentorLessons = proj.mentorLessons.filter(i => i.id != mentorLesson);
        for (const student of proj.students) {
            if (student.mentorLessonId == mentorLesson) {
                student.mentorLessonId = -1;
            }
        }
        await this.writeProject(project, proj);
        close();
        return true;
    }

    async deleteStudentGroup(project: ProjectID, studentGroup: StudentGroupID): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return false;
        }
        if (proj.archived) {
            console.info(`Did not delete student group in project ${project} as it is archived!`);
            close();
            return false;
        }

        proj.studentGroups = (proj.studentGroups ?? []).filter(i => i.id != studentGroup);

        await this.writeProject(project, proj);
        close();
        return true;
    }

    async setStudents(project: ProjectID, students: Student[]): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return false;
        }
        if (proj.archived) {
            console.info(`Did not set students in project ${project} as it is archived!`);
            close();
            return false;
        }

        proj.students = students;

        await this.writeProject(project, proj);
        close();
        return true;
    }

    async setTeachers(project: ProjectID, teachers: Teacher[]): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return false;
        }
        if (proj.archived) {
            console.info(`Did not set teachers in project ${project} as it is archived!`);
            close();
            return false;
        }

        proj.teachers = teachers;

        await this.writeProject(project, proj);
        close();
        return true;
    }

    async setCourses(project: ProjectID, courses: Course[]): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return false;
        }
        if (proj.archived) {
            console.info(`Did not set courses in project ${project} as it is archived!`);
            close();
            return false;
        }

        proj.courses = courses;

        await this.writeProject(project, proj);
        close();
        return true;
    }

    async setMentorLessons(project: ProjectID, mentorLessons: MentorLesson[]): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return false;
        }
        if (proj.archived) {
            console.info(`Did not set mentor lessons in project ${project} as it is archived!`);
            close();
            return false;
        }

        proj.mentorLessons = mentorLessons;

        await this.writeProject(project, proj);
        close();
        return true;
    }

    async setStudentGroups(project: ProjectID, studentGroups: StudentGroup[]): Promise<boolean> {
        const close = await this.mutex.blockFile(this.getPath(project));
        if (!await this.hasSavedProject(project)) {
            console.log("The provided project does not exist!");
            close();
            return false;
        }
        const proj = await this.readProject(project);
        if (!proj) {
            console.warn(`There was an issue with reading project ${project}!`);
            close();
            return false;
        }
        if (proj.archived) {
            console.info(`Did not set student groups in project ${project} as it is archived!`);
            close();
            return false;
        }

        proj.studentGroups = studentGroups;

        await this.writeProject(project, proj);
        close();
        return true;
    }
}

const listFilesInDirectory = async (directory: string, fileExtension: string): Promise<string[]> => {
    return new Promise<string[]>((resolve, reject) => {
        readdir(directory, {withFileTypes: true}, (err, files) => {
            if (err) {
                console.error(`Failed to list all files in directory "${directory}": ${err}`)
                reject(err);
            }

            if (!files || files.length == 0) {
                return [];
            }
            const f: string[] = [];

            for (const file of files) {
                if (!file.isFile()) {
                    continue;
                }
                if (file.name.endsWith(`.${fileExtension}`)) {
                    f.push(file.name);
                }
            }
            resolve(f);
        });
    });
}

const makeFileName = (id: ProjectID) => `${id}.json`;
const makeID = (path: string): ProjectID => (path.slice(0, path.length - 5) as ProjectID);

