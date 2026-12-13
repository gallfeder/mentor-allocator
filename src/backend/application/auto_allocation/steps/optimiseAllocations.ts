import {AllocationParameters, mentorLessonAllocationSize} from "../shared";

export default function (
    original: AllocationParameters,
    targetStudents: Map<string, number>
): AllocationParameters {
    const {mentorLessons, unallocatedAllocationElements} = structuredClone(original);

    const orderedLessons = Array
        .from(mentorLessons, ([,lesson]) => lesson)
        .sort((a, b) => mentorLessonAllocationSize(a) - mentorLessonAllocationSize(b));


    for (let lessonIndex = 0; lessonIndex < orderedLessons.length; lessonIndex++) {
        const lesson = orderedLessons[lessonIndex];
        const targetSize = targetStudents.get(lesson.grade) ?? 0;

        if (mentorLessonAllocationSize(lesson) >= targetSize) {
            continue;
        }

        for (let i = lessonIndex + 1; i < orderedLessons.length; i++) {
            if (mentorLessonAllocationSize(lesson) >= targetSize) {
                break;
            }
            if (orderedLessons[i].grade != lesson.grade) {
                continue;
            }

            for (const allocated of orderedLessons[i].allocatedAllocationElements) {
                if (mentorLessonAllocationSize(lesson) + allocated.studentIDs.length > targetSize) {
                    continue;
                }

                if (allocated.compatibleTeacherIDs.findIndex(e => e == lesson.teacherID) == -1) {
                    continue;
                }

                lesson.allocatedAllocationElements.push(allocated);
                orderedLessons[i].allocatedAllocationElements = orderedLessons[i].allocatedAllocationElements.filter(elem => elem.id != allocated.id);
            }

            for (const elem of unallocatedAllocationElements) {
                if (mentorLessonAllocationSize(lesson) >= targetSize) {
                    break;
                }

                if (elem.compatibleTeacherIDs.findIndex(e => e == lesson.teacherID) == -1) {
                    continue;
                }

                lesson.allocatedAllocationElements.push(elem);
                unallocatedAllocationElements.delete(elem);
            }
        }
    }
    return {
        mentorLessons: mentorLessons,
        unallocatedAllocationElements: unallocatedAllocationElements
    }
}
