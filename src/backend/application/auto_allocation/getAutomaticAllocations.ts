import {Project, Student, StudentID, TeacherID} from "../../../shared/types";
import {StudentAllocation} from "../../shared/internal_types";
import {AllocationElement, mentorLessonAllocationSize, ProposedMentorLessonAllocation} from "./shared";
import formatDataForAutomaticAllocation from "./formatDataForAutomaticAllocation";
import getAllocationsFromProposedMentorLessons from "./getAllocationsFromProposedMentorLessons";
import getAllocatableAllocationElementsForMentorLesson from "./getAllocatableAllocationElementsForMentorLesson";
import {getHighestPriorityMentorLesson} from "./priority";
import getAllocationElements from "./getAllocationElements";

export default function (project: Project): StudentAllocation[] {
    // TODO: move everything to formatDataForAutomaticAllocation and get rid of unused data returns (e.g. studentTeachers, ...)
    const {studentTeachers, unallocatedStudents, targetStudentsPerLesson, mentorLessons} = formatDataForAutomaticAllocation(project);
    const students = new Map<StudentID, Student>(project.students.map(s => [s.id, s]));

    const allocationElements = getAllocationElements(unallocatedStudents, project.studentGroups, studentTeachers);
    const unallocatedAllocationElements: Set<AllocationElement> = new Set<AllocationElement>(allocationElements);

    const unallocatedStudentsSize = () => Array.from(unallocatedAllocationElements)
        .map(e => e.studentIDs.length)
        .reduce((prev, current) => prev + current);

    const getAllocatableAllocationElements = (ml: ProposedMentorLessonAllocation): AllocationElement[] => getAllocatableAllocationElementsForMentorLesson(ml, Array.from(unallocatedAllocationElements), mentorLessons);
    
    const canAllocateMoreStudentElements = (): boolean => {
        if (unallocatedAllocationElements.size == 0) {
            return false;
        }
        for (const elem of unallocatedAllocationElements) {
            const teachers = new Set<TeacherID>(elem.compatibleTeacherIDs);
            if (teachers.size == 0 || elem.studentIDs.length == 0) {
                continue;
            }

            const grade = students.get(elem.studentIDs[0])?.grade;
            if (!grade) {
                continue;
            }
            const targetStudents = (targetStudentsPerLesson.get(grade) ?? 0);

            for (const [,ml] of mentorLessons) {
                const size = mentorLessonAllocationSize(ml);
                if (ml.grade == grade && (size + elem.studentIDs.length) <= targetStudents && teachers.has(ml.teacherID)) {
                    return true;
                }
            }
        }
        return false;
    }

    const allocateStudentElementToLesson = (element: AllocationElement, mentorLesson: ProposedMentorLessonAllocation) => {
        const s = students.get(element.studentIDs[0]);
        if (!s || s.grade != mentorLesson.grade) {
            return;
        }
        mentorLesson.allocatedAllocationElements.push(element);
        unallocatedAllocationElements.delete(element);
    }


    while (canAllocateMoreStudentElements()) {
        const ml = getHighestPriorityMentorLesson(
            mentorLessons,
            unallocatedStudentsSize(),
            targetStudentsPerLesson,
            ml => getAllocatableAllocationElements(ml).length
        );
        const allocatableAllocationElements: AllocationElement[] = getAllocatableAllocationElements(ml);
        const elem = allocatableAllocationElements.shift();
        if (!elem) {
            continue;
        }
        allocateStudentElementToLesson(elem, ml);
    }
    if (unallocatedAllocationElements.size == 0) {
        return getAllocationsFromProposedMentorLessons(mentorLessons);
    }

    /*optimiseAllocations(mentorLessons, studentTeachers, targetStudentsPerLesson);

    if (unallocatedAllocationElements.size == 0) {
        return getAllocationsFromProposedMentorLessons(mentorLessons);
    }*/

    const toAllocate = unallocatedStudentsSize();

    for (let i = 0; i < toAllocate; i++) {

        for (const [,mentorLesson] of mentorLessons) {
            const maxSize = (targetStudentsPerLesson.get(mentorLesson.grade) ?? 0) + i;

            if (mentorLessonAllocationSize(mentorLesson) >= maxSize) {
                continue;
            }

            const elements = Array.from(unallocatedAllocationElements);
            if (!elements) {
                continue;
            }
            for (const elem of elements) {
                if (mentorLessonAllocationSize(mentorLesson) >= maxSize) {
                    break;
                }
                if (elem.compatibleTeacherIDs.findIndex(t => t == mentorLesson.teacherID) == -1) {
                    continue;
                }

                allocateStudentElementToLesson(elem, mentorLesson);
            }
        }
    }

    return getAllocationsFromProposedMentorLessons(mentorLessons);
}

/*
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
 */

