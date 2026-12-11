import {mentorLessonAllocationSize, ProposedMentorLessonAllocation} from "./shared";
import {MentorLessonID} from "../../../shared/types";

export const getHighestPriorityMentorLesson = (mentorLessons: Map<MentorLessonID, ProposedMentorLessonAllocation>, totalUnallocated: number, targetStudentsPerGrade: Map<string, number>, getAllocatableStudentsLength: ((ml: ProposedMentorLessonAllocation) => number)): ProposedMentorLessonAllocation => {
    const priorities: {m: ProposedMentorLessonAllocation, priority: number}[] = [];
    for (const [,ml] of mentorLessons) {
        priorities.push({
            m: ml,
            priority: getAllocationPriority(
                totalUnallocated,
                getAllocatableStudentsLength(ml),
                targetStudentsPerGrade.get(ml.grade) ?? 0,
                mentorLessonAllocationSize(ml)
            ),
        });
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

