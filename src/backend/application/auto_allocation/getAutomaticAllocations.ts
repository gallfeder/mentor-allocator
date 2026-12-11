import {MentorLessonID, Project, Student, StudentGroupID, StudentID, TeacherID} from "../../../shared/types";
import {StudentAllocation} from "../../shared/internal_types";
import {mentorLessonAllocationSize, ProposedMentorLessonAllocation} from "./shared";
import formatDataForAutomaticAllocation from "./formatDataForAutomaticAllocation";
import getStudentGroupTeachers from "./getStudentGroupTeachers";
import getAllocationsFromProposedMentorLessons from "./getAllocationsFromProposedMentorLessons";
import getAllocatableStudentsForMentorLesson from "./getAllocatableStudentsForMentorLesson";
import {getHighestPriorityMentorLesson} from "./priority";

export default function (project: Project): StudentAllocation[] {
    const {studentTeachers, teacherStudents, unallocatedStudents, targetStudentsPerLesson, mentorLessons} = formatDataForAutomaticAllocation(project);
    const students = new Map<StudentID, Student>(project.students.map(s => [s.id, s]));

    const studentGroupTeachers: Map<StudentGroupID, TeacherID[]> = getStudentGroupTeachers(project.studentGroups, studentTeachers);

    const getAllocatableStudents = (ml: ProposedMentorLessonAllocation) => getAllocatableStudentsForMentorLesson(ml, teacherStudents, unallocatedStudents, students, studentTeachers, mentorLessons);
    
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
                if (ml.grade == students.get(sID)?.grade && mentorLessonAllocationSize(ml) < (targetStudentsPerLesson.get(ml.grade) ?? 0) && teachers.has(ml.teacherID)) {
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

    const sortedStudentGroups = (project.studentGroups ?? []).sort((a, b) => b.studentIDs.length - a.studentIDs.length);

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
            .sort((a, b) => mentorLessonAllocationSize(b) - mentorLessonAllocationSize(a));

        let found = false;
        for (const mentorLesson of designatableMentorLessons) {
            if ((targetStudentsPerLesson.get(mentorLesson.grade) ?? 0) - mentorLessonAllocationSize(mentorLesson) < studentGroup.studentIDs.length) {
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
        const ml = getHighestPriorityMentorLesson(
            mentorLessons,
            unallocatedStudents.size,
            targetStudentsPerLesson,
            ml => getAllocatableStudents(ml).length
        );
        const allocatableStudentIDs = getAllocatableStudents(ml);
        const studentID = allocatableStudentIDs.shift();
        if (!studentID) {
            continue;
        }
        allocateStudentToLesson(studentID, ml);
    }
    if (unallocatedStudents.size == 0) {
        return getAllocationsFromProposedMentorLessons(mentorLessons);
    }

    optimiseAllocations(mentorLessons, studentTeachers, targetStudentsPerLesson);

    if (unallocatedStudents.size == 0) {
        return getAllocationsFromProposedMentorLessons(mentorLessons);
    }

    const toAllocate = unallocatedStudents.size;
    for (let i = 0; i < toAllocate; i++) {

        for (const [,mentorLesson] of mentorLessons) {
            const maxSize = (targetStudentsPerLesson.get(mentorLesson.grade) ?? 0) + i;

            if (mentorLessonAllocationSize(mentorLesson) > maxSize) {
                continue;
            }

            const students = teacherStudents.get(mentorLesson.teacherID);
            if (!students) {
                continue;
            }
            for (const student of students) {
                if (mentorLessonAllocationSize(mentorLesson) > maxSize) {
                    break;
                }
                if (!unallocatedStudents.has(student)) {
                    continue;
                }

                allocateStudentToLesson(student, mentorLesson);
            }
        }
    }

    return getAllocationsFromProposedMentorLessons(mentorLessons);
}

const optimiseAllocations = (mentorLessons: Map<MentorLessonID, ProposedMentorLessonAllocation>, studentTeachers: Map<StudentID, TeacherID[]>, targetStudents: Map<string, number>) => {
    const orderedLessons = Array.from(mentorLessons, ([,lesson]) => lesson).sort((a, b) => (a.untouchableAllocations + a.studentIDs.length) - (b.untouchableAllocations + b.studentIDs.length));


    for (let lessonIndex = 0; lessonIndex < orderedLessons.length; lessonIndex++) {
        const lesson = orderedLessons[lessonIndex];

        if (mentorLessonAllocationSize(lesson) >= (targetStudents.get(lesson.grade) ?? 0)) {
            continue;
        }

        for (let i = lessonIndex; i < orderedLessons.length; i++) {
            if (mentorLessonAllocationSize(lesson) > (targetStudents.get(lesson.grade) ?? 0)) {
                break;
            }
            if (orderedLessons[i].grade != lesson.grade) {
                continue;
            }

            for (const student of orderedLessons[i].studentIDs) {
                if (mentorLessonAllocationSize(lesson) >= (targetStudents.get(lesson.grade) ?? 0)) {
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

