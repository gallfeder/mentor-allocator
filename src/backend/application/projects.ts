import {
    Course,
    CourseID,
    Day,
    MentorLesson,
    MentorLessonID,
    Project,
    ProjectID,
    ProjectOverview,
    Student, StudentGroup, StudentGroupID,
    StudentID,
    Teacher,
    TeacherID
} from "../../shared/types";
import JSONDatabase from "../infrastructure/database/json";
import Database from "../infrastructure/database/interface";
import {v4 as getUUID} from 'uuid';
import {getAutomaticAllocations, isAllocationViolatingStudentGroups} from "./allocation";
import {ImportSettings} from "../../shared/import";
import {getDataFromImport} from "../infrastructure/import/import";
import {ExportSettings} from "../../shared/export";
import {exportData} from "../infrastructure/export/export";

const db: Database = new JSONDatabase();

export const getAllProjects = (): Promise<ProjectOverview[]> => {
    return db.getProjects();
}

export const getProject = (id: ProjectID): Promise<Project | undefined> => {
    return db.getProject(id);
}

export const getStudentsOfProject = (project: ProjectID): Promise<Student[]> => {
    return db.getStudents(project);
}

export const getTeachersOfProject = (project: ProjectID): Promise<Teacher[]> => {
    return db.getTeachers(project);
}

export const getCoursesOfProject = (project: ProjectID): Promise<Course[]> => {
    return db.getCourses(project);
}

export const getMentorLessonsOfProject = (project: ProjectID): Promise<MentorLesson[]> => {
    return db.getMentorLessons(project);
}

export const getStudentGroupsOfProject = (project: ProjectID): Promise<StudentGroup[]> => {
    return db.getStudentGroups(project);
}

export const createProject = async (name: string, importSettings?: ImportSettings): Promise<ProjectID | undefined> => {
    if (name == "") {
        return undefined;
    }
    const prID = getUUID();
    const result = await db.createProject(prID, name)
    if (!result) {
        return undefined;
    }
    if (!importSettings) {
        return prID;
    }

    const data = await getDataFromImport(importSettings);
    if (!data) {
        console.log("Failed to get data from import. Aborting project creation!");
        await db.deleteProject(prID);
        return undefined;
    }

    const results = await Promise.all([
        db.setStudents(prID, data.students),
        db.setTeachers(prID, data.teacher),
        db.setCourses(prID, data.courses),
        db.setMentorLessons(prID, data.mentorLessons),
        db.setStudentGroups(prID, data.studentGroups),
    ]);
    if (results.findIndex(e => !e) != -1) {
        console.log(`Failed to set data for new project from import! Results of setting data are: ${results}`);
        await db.deleteProject(prID);
        return undefined;
    }

    return prID;
}

export const createStudentInProject = async (prID: ProjectID, name: string, surname: string, grade: string): Promise<StudentID | undefined> => {
    if (prID == "" || name == "" || surname == "" || grade == "") {
        return undefined;
    }

    return db.createStudent(prID, name, surname, grade);
}

export const createTeacherInProject = async (prID: ProjectID, surname: string, name?: string, shorthand?: string): Promise<TeacherID | undefined> => {
    if (prID == "" || name == "") {
        return undefined;
    }

    return db.createTeacher(prID, surname, name, shorthand);
}

export const createMentorLessonInProject = async (prID: ProjectID, day: Day, lesson: number, teacherID: TeacherID, grade: string): Promise<MentorLessonID | undefined> => {
    if (prID == "" || teacherID < 1) {
        return undefined;
    }

    return db.createMentorLesson(prID, day, lesson, teacherID, grade);
}

export const createCourseInProject = async (prID: ProjectID, teacherID: TeacherID, grade: string, name: string): Promise<CourseID | undefined> => {
    if (prID == "" || teacherID < 1 || grade == "" || name == "") {
        return undefined;
    }

    return db.createCourse(prID, teacherID, grade, name)
}

export const createStudentGroupInProject = async (prID: ProjectID, studentIDs?: StudentID[], unallocateAllInsteadOfRejectOnConflict?: boolean): Promise<StudentGroupID | undefined> => {
    if (prID == "") {
        return undefined;
    }

    if (studentIDs && !unallocateAllInsteadOfRejectOnConflict) {
        const students = await db.getStudents(prID);

        const mapped = new Map<StudentID, Student>(students.map(s => [s.id, s]));

        let sharedMentorLessonID = -1;
        for (const studentID of studentIDs) {
            const ml = mapped.get(studentID)?.mentorLessonId;
            if (ml && ml != -1) {
                sharedMentorLessonID = ml;
            }
        }

        for (const sID of studentIDs) {
            if (sharedMentorLessonID == -1) {
                break;
            }

            const student = mapped.get(sID);
            if (!student) {
                console.warn(`Could not verify existence of student ${sID} and thus did not attempt to add said student to newly created student group!`);
                return undefined;
            }
            if (student.mentorLessonId != -1 && student.mentorLessonId != sharedMentorLessonID) {
                console.info(`Aborted adding student ${sID} to newly created student group as the groups shared mentor lesson (${sharedMentorLessonID}) differs from the students current mentor lesson (${student.mentorLessonId})!`);
                return undefined;
            }
        }
    }

    return db.createStudentGroup(prID, studentIDs);
}

export const editProjectName = async (project: ProjectID, name: string): Promise<boolean> => {
    return db.editProjectName(project, name);
}

export const editStudentInProject = async (project: ProjectID, student: StudentID, name?: string, surname?: string, grade?: string): Promise<Student | undefined> => {
    if (!name && !surname && !grade) {
        console.log("Nothing to edit was provided!");
        return undefined;
    }

    return db.editStudent(project, student, name, surname, grade);
}

export const editTeacherInProject = async (project: ProjectID, teacher: TeacherID, surname?: string, name?: string, shorthand?: string): Promise<Teacher | undefined> => {
    if (!name && !surname && !shorthand) {
        console.log("Nothing to edit was provided!");
        return undefined;
    }

    return db.editTeacher(project, teacher, surname, name, shorthand);
}

export const editMentorLessonInProject = async (project: ProjectID, mentorLesson: MentorLessonID, day?: Day, lesson?: number, teacher?: TeacherID, grade?: string): Promise<MentorLesson | undefined> => {
    if (!day && !lesson && !teacher && !grade) {
        console.log("Nothing to edit was provided!");
        return undefined;
    }

    return db.editMentorLesson(project, mentorLesson, day, lesson, teacher, grade);
}

export const editCourseInProject = async (project: ProjectID, course: CourseID, teacher?: TeacherID, grade?: string, name?: string): Promise<Course | undefined> => {
    if (!teacher && !grade && !name) {
        console.log("Nothing to edit was provided!");
        return undefined;
    }

    return db.editCourse(project, course, teacher, grade, name);
}

export const editStudentGroupInProject = async (project: ProjectID, studentGroupID: StudentGroupID, addStudentIDs?: StudentID[], removeStudentIDs?: StudentID[], unallocateInsteadOfRejectOnAddConflict?: boolean): Promise<StudentGroup | undefined> => {
    if (project.length == 0 || (!addStudentIDs && ! removeStudentIDs)) {
        console.log("Nothing to edit was provided!");
        return undefined;
    }

    if (addStudentIDs && !unallocateInsteadOfRejectOnAddConflict) {
        const [students, studentGroup] = await Promise.all([
            db.getStudents(project),
            db.getStudentGroups(project).then(sgs => sgs.find(sg => sg.id == studentGroupID)),
        ]);
        const mapped = new Map<StudentID, Student>(students.map(s => [s.id, s]));

        if (!studentGroup) {
            console.info("Could not edit student group as it does not exist!");
            return undefined;
        }

        let mentorLessonID = -1;
        for (const studentID of studentGroup.studentIDs) {
            const ml = mapped.get(studentID)?.mentorLessonId;
            if (ml && ml != -1) {
                mentorLessonID = ml;
            }
        }

        for (const sID of addStudentIDs) {
            if (mentorLessonID == -1) {
                break;
            }

            const student = mapped.get(sID);
            if (!student) {
                console.warn(`Could not verify existence of student ${sID} and thus did not attempt to add said student to student group ${studentGroupID}!`);
                return undefined;
            }
            if (student.mentorLessonId != -1 && student.mentorLessonId != mentorLessonID) {
                console.info(`Aborted adding student ${sID} to group ${studentGroupID} as the groups mentor lesson (${mentorLessonID}) differs from the students current mentor lesson (${student.mentorLessonId})!`);
                return undefined;
            }
        }
    }

    return db.editStudentGroup(project, studentGroupID, addStudentIDs, removeStudentIDs);
}

export const allocateStudentsToLesson = async (project: ProjectID, lesson: MentorLessonID, students: StudentID | StudentID[]): Promise<boolean> => {
    const [storedStudents, studentGroups] = await Promise.all([
        db.getStudents(project),
        db.getStudentGroups(project),
    ]);

    if (isAllocationViolatingStudentGroups(lesson, Array.isArray(students) ? students : [students], storedStudents, studentGroups)) {
        console.log("Allocation aborted as the provided allocations would violate student group constraints!");
        return false;
    }

    if (Array.isArray(students)) {
        return db.allocateStudents(project, lesson, students);
    }
    return db.allocateStudent(project, lesson, students);
}

export const deleteProject = async (prID: ProjectID): Promise<boolean> => {
    if (prID.length == 0) {
        return false;
    }
    return db.deleteProject(prID);
}

export const deleteStudent = async (prID: ProjectID, id: StudentID): Promise<boolean> => {
    if (prID.length == 0) {
        return false;
    }
    return db.deleteStudent(prID, id);
}

export const deleteTeacher = async (prID: ProjectID, id: TeacherID): Promise<boolean> => {
    if (prID.length == 0) {
        return false;
    }
    return db.deleteTeacher(prID, id);
}

export const deleteCourse = async (prID: ProjectID, id: CourseID): Promise<boolean> => {
    if (prID.length == 0) {
        return false;
    }
    return db.deleteCourse(prID, id);
}

export const deleteMentorLesson = async (prID: ProjectID, id: MentorLessonID): Promise<boolean> => {
    if (prID.length == 0) {
        return false;
    }
    return db.deleteMentorLesson(prID, id);
}

export const deleteStudentGroup = async (prID: ProjectID, id: StudentGroupID): Promise<boolean> => {
    if (prID.length == 0) {
        return false;
    }
    return db.deleteStudentGroup(prID, id);
}

export const automaticallyAllocateStudents = async (prID: ProjectID): Promise<Student[] | undefined> => {
    if (prID.length == 0) {
        return undefined;
    }
    const proj = await db.getProject(prID);
    if (!proj) {
        return undefined;
    }

    const recommendations = getAutomaticAllocations(proj);
    if (recommendations.length == 0) {
        return proj.students;
    }

    for (const r of recommendations) {
        const student = proj.students.find(s => s.id == r.student);
        if (!student) {
            continue;
        }
        student.mentorLessonId = r.allocation;
    }

    const ok = await db.setStudents(prID, proj.students);
    if (!ok) {
        return undefined;
    }

    return proj.students;
}

export const exportProject = async (prID: ProjectID, settings: ExportSettings): Promise<boolean> => {
    if (prID.length == 0) {
        return false;
    }
    const proj = await db.getProject(prID);
    if (!proj) {
        return false;
    }

    return exportData(proj, settings);
}
