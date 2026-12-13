import {mentorLessonAllocationSize, ProposedMentorLessonAllocation} from "../shared";
import {MentorLessonID} from "../../../../shared/types";

export const getHighestPriorityMentorLesson = (
    mentorLessons: Map<MentorLessonID, ProposedMentorLessonAllocation>,
    totalUnallocated: number,
    targetStudentsPerGrade: Map<string, number>,
    getAllocatableStudentsLength: ((ml: ProposedMentorLessonAllocation) => number)
): ProposedMentorLessonAllocation | undefined => {
    const priorities: {m: ProposedMentorLessonAllocation, priority: number}[] = [];
    for (const [,ml] of mentorLessons) {
        const possibleAllocations = getAllocatableStudentsLength(ml)
        if (possibleAllocations == 0) {
            continue;
        }
        priorities.push({
            m: ml,
            priority: getAllocationPriority(
                totalUnallocated,
                possibleAllocations,
                targetStudentsPerGrade.get(ml.grade) ?? 0,
                mentorLessonAllocationSize(ml)
            ),
        });
    }
    if (priorities.length == 0) {
        return undefined;
    }
    const highestPriority = priorities.reduce((highest, current) => highest.priority < current.priority ? current : highest);
    return highestPriority.m;
}

export const getAllocationPriority = (unallocatedStudents: number, allocatable: number, studentsPerLesson: number, allocated: number) => {
    if (allocatable <= 0) {
        return 0;
    }
    return (unallocatedStudents / allocatable) * (studentsPerLesson - allocated);
};

