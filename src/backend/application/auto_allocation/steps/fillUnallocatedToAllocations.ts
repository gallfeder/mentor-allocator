import {AllocationParameters, getUnallocatedStudentsSize, mentorLessonAllocationSize} from "../shared";

export default function(
    original: AllocationParameters,
    targetStudents: Map<string, number>
): AllocationParameters {
    const {mentorLessons, unallocatedAllocationElements} = structuredClone(original);

    const toAllocate = getUnallocatedStudentsSize(unallocatedAllocationElements);

    for (let i = 0; i < toAllocate; i++) {

        for (const [,mentorLesson] of mentorLessons) {
            const maxSize = (targetStudents.get(mentorLesson.grade) ?? 0) + i;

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
                if (elem.grade != mentorLesson.grade) {
                    continue;
                }
                if (elem.compatibleTeacherIDs.findIndex(t => t == mentorLesson.teacherID) == -1) {
                    continue;
                }

                mentorLesson.allocatedAllocationElements.push(elem);
                unallocatedAllocationElements.delete(elem);
            }
        }
    }

    return {
        mentorLessons: mentorLessons,
        unallocatedAllocationElements: unallocatedAllocationElements
    }
}