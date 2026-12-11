import {MentorLessonID, Project, Student, StudentGroupID, StudentID, TeacherID} from "../../../shared/types";
import {StudentAllocation} from "../../shared/internal_types";
import {ProposedMentorLessonAllocation} from "./types";
import formatDataForAutomaticAllocation from "./formatDataForAutomaticAllocation";

export default function (project: Project): StudentAllocation[] {
    const {studentTeachers, teacherStudents, unallocatedStudents, targetStudentsPerLesson, mentorLessons} = formatDataForAutomaticAllocation(project);
    const students = new Map<StudentID, Student>(project.students.map(s => [s.id, s]));

    const possibleMentorTeachersInGrade = (grade: string): Set<TeacherID> => {
        const possible = new Set<TeacherID>();

        for (const [,ml] of mentorLessons) {
            if (ml.grade != grade) {
                continue;
            }
            possible.add(ml.teacherID);
        }

        return possible;
    }

    const studentGroupTeachers: Map<StudentGroupID, TeacherID[]> = (() => {
        return new Map<StudentGroupID, TeacherID[]>((project.studentGroups ?? []).map(group => {
            let sharedTeachers = new Set<TeacherID>(studentTeachers.get(group.studentIDs[0]));

            for (let i = 1; i < group.studentIDs.length; i++) {
                sharedTeachers = sharedTeachers.intersection(new Set<TeacherID>(studentTeachers.get(group.studentIDs[i])));
            }
            return [group.id, Array.from(sharedTeachers)];
        }));
    })();

    const getAllocations = (): StudentAllocation[] => {
        const allocations: StudentAllocation[] = [];
        for (const [mlID,ml] of mentorLessons) {
            ml.studentIDs.forEach(sID => allocations.push({
                student: sID,
                allocation: mlID
            }));
        }
        return allocations;
    }

    const makeAllocatableStudents = (ml: ProposedMentorLessonAllocation): StudentID[] => (teacherStudents.get(ml.teacherID) ?? []).filter(s => {
        if (!unallocatedStudents.has(s)) {
            return false;
        }
        const student = students.get(s);
        if (!student) {
            return false;
        }
        return student.grade == ml.grade
    }).sort((aSID, bSID): number => {
        const possibleTeachers = possibleMentorTeachersInGrade(ml.grade);

        const aTeachers = studentTeachers.get(aSID)?.filter(teacher => possibleTeachers.has(teacher)) ?? [];
        const bTeachers = studentTeachers.get(bSID)?.filter(teacher => possibleTeachers.has(teacher)) ?? [];

        return aTeachers.length - bTeachers.length;
    });

    const getHighestPriorityMentorLesson = (): ProposedMentorLessonAllocation => {
        const priorities: {m: ProposedMentorLessonAllocation, priority: number}[] = [];
        for (const [,ml] of mentorLessons) {
            const students = makeAllocatableStudents(ml);
            priorities.push({
                m: ml,
                priority: getAllocationPriority(
                    unallocatedStudents.size,
                    students.length,
                    targetStudentsPerLesson.get(ml.grade) ?? 0,
                    size(ml)
                ),
            });
        }
        const highestPriority = priorities.reduce((highest, current) => highest.priority < current.priority ? current : highest);
        return highestPriority.m;
    }

    const canAllocateMoreStudents = (): boolean => {
        if (unallocatedStudents.size == 0) {
            return false;
        }
        for (const sID of unallocatedStudents) {
            const teachers = new Set<TeacherID>(studentTeachers.get(sID) ?? []);
            if (teachers.size == 0) {
                continue;
            }

            for (const [,ml] of mentorLessons) {
                if (ml.grade == students.get(sID)?.grade && size(ml) < (targetStudentsPerLesson.get(ml.grade) ?? 0) && teachers.has(ml.teacherID)) {
                    return true;
                }
            }
        }
        return false;
    }

    const allocateStudentToLesson = (studentID: StudentID, mentorLesson: ProposedMentorLessonAllocation) => {
        const s = students.get(studentID);
        if (!s || s.grade != mentorLesson.grade) {
            return;
        }
        mentorLesson.studentIDs.push(studentID);
        unallocatedStudents.delete(studentID);
    }

    const sortedStudentGroups = (project.studentGroups ?? []).sort((a, b) => b.studentIDs.length - a.studentIDs.length)

    const unallocatedGroupMembers: StudentID[] = [];

    for (const studentGroup of sortedStudentGroups) {
        const teachers = studentGroupTeachers.get(studentGroup.id);
        if (!teachers) {
            unallocatedGroupMembers.push(...studentGroup.studentIDs)
            continue;
        }
        const designatableMentorLessons = Array.from(mentorLessons)
            .map(e => e[1])
            .filter(ml => teachers.findIndex(t => t == ml.teacherID) != -1)
            .sort((a, b) => size(b) - size(a));

        let found = false;
        for (const mentorLesson of designatableMentorLessons) {
            if ((targetStudentsPerLesson.get(mentorLesson.grade) ?? 0) - size(mentorLesson) < studentGroup.studentIDs.length) {
                continue;
            }
            found = true;
            studentGroup.studentIDs.forEach(s => allocateStudentToLesson(s, mentorLesson));
            break;
        }
        if (!found) {
            unallocatedGroupMembers.push(...studentGroup.studentIDs)
        }
    }
    for (const s of unallocatedGroupMembers) {
        unallocatedStudents.delete(s)
    }


    while (canAllocateMoreStudents()) {
        const ml = getHighestPriorityMentorLesson();
        const allocatableStudentIDs = makeAllocatableStudents(ml);
        const studentID = allocatableStudentIDs.shift();
        if (!studentID) {
            continue;
        }
        allocateStudentToLesson(studentID, ml);
    }
    if (unallocatedStudents.size == 0) {
        return getAllocations();
    }

    optimiseAllocations(mentorLessons, studentTeachers, targetStudentsPerLesson);

    if (unallocatedStudents.size == 0) {
        return getAllocations();
    }

    const toAllocate = unallocatedStudents.size;
    for (let i = 0; i < toAllocate; i++) {

        for (const [,mentorLesson] of mentorLessons) {
            const maxSize = (targetStudentsPerLesson.get(mentorLesson.grade) ?? 0) + i;

            if (size(mentorLesson) > maxSize) {
                continue;
            }

            const students = teacherStudents.get(mentorLesson.teacherID);
            if (!students) {
                continue;
            }
            for (const student of students) {
                if (size(mentorLesson) > maxSize) {
                    break;
                }
                if (!unallocatedStudents.has(student)) {
                    continue;
                }

                allocateStudentToLesson(student, mentorLesson);
            }
        }
    }

    return getAllocations();
}


const getAllocationPriority = (unallocatedStudents: number, allocatable: number, studentsPerLesson: number, allocated: number) => {
    if (allocatable <= 0) {
        return 0;
    }
    return (unallocatedStudents / allocatable) * (studentsPerLesson - allocated);
};

const optimiseAllocations = (mentorLessons: Map<MentorLessonID, ProposedMentorLessonAllocation>, studentTeachers: Map<StudentID, TeacherID[]>, targetStudents: Map<string, number>) => {
    const orderedLessons = Array.from(mentorLessons, ([,lesson]) => lesson).sort((a, b) => (a.untouchableAllocations + a.studentIDs.length) - (b.untouchableAllocations + b.studentIDs.length));


    for (let lessonIndex = 0; lessonIndex < orderedLessons.length; lessonIndex++) {
        const lesson = orderedLessons[lessonIndex];

        if (size(lesson) >= (targetStudents.get(lesson.grade) ?? 0)) {
            continue;
        }

        for (let i = lessonIndex; i < orderedLessons.length; i++) {
            if (size(lesson) > (targetStudents.get(lesson.grade) ?? 0)) {
                break;
            }
            if (orderedLessons[i].grade != lesson.grade) {
                continue;
            }

            for (const student of orderedLessons[i].studentIDs) {
                if (size(lesson) >= (targetStudents.get(lesson.grade) ?? 0)) {
                    break;
                }

                const possibleTeachers = studentTeachers.get(student)
                if (!possibleTeachers || possibleTeachers.findIndex(e => e == lesson.teacherID) == -1) {
                    continue;
                }

                lesson.studentIDs.push(student);
                orderedLessons[i].studentIDs = orderedLessons[i].studentIDs.filter(id => id != student);
            }
        }
    }
}


const size = (lesson: ProposedMentorLessonAllocation): number => {
    return lesson.untouchableAllocations + lesson.studentIDs.length;
}
