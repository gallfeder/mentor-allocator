import {Student, StudentID, TeacherID} from "../../../../shared/types";
import {
    AllocationElement,
    AllocationParameters,
    getUnallocatedStudentsSize,
    mentorLessonAllocationSize
} from "../shared";
import {getHighestPriorityMentorLesson} from "../helpers/priority";
import getAllocatableAllocationElementsForMentorLesson
    from "../helpers/getAllocatableAllocationElementsForMentorLesson";

export default function (
    params: AllocationParameters,
    targetStudents: Map<string, number>,
    students: Map<StudentID, Student>,
): AllocationParameters {
    const {mentorLessons, unallocatedAllocationElements} = structuredClone(params);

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
            const target = (targetStudents.get(grade) ?? 0);

            for (const [,ml] of mentorLessons) {
                const size = mentorLessonAllocationSize(ml);
                if (ml.grade == grade && (size + elem.studentIDs.length) <= target && teachers.has(ml.teacherID)) {
                    return true;
                }
            }
        }
        return false;
    }

    while (canAllocateMoreStudentElements()) {
        const ml = getHighestPriorityMentorLesson(
            mentorLessons,
            getUnallocatedStudentsSize(unallocatedAllocationElements),
            targetStudents,
            ml => getAllocatableAllocationElementsForMentorLesson(ml, Array.from(unallocatedAllocationElements), mentorLessons).length
        );
        if (!ml) {
            break;
        }
        const allocatableAllocationElements: AllocationElement[] = getAllocatableAllocationElementsForMentorLesson(ml, Array.from(unallocatedAllocationElements), mentorLessons);
        const elem = allocatableAllocationElements.shift();
        if (!elem) {
            continue;
        }

        ml.allocatedAllocationElements.push(elem);
        unallocatedAllocationElements.delete(elem);
    }

    return {
        mentorLessons: mentorLessons,
            unallocatedAllocationElements: unallocatedAllocationElements
    };
}