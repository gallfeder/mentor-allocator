import {AllocationUnit, MentorLessonID, TeacherID} from "../../../shared/types";

export interface ProposedMentorLessonAllocation {
    mentorLessonID: MentorLessonID;
    teacherID: TeacherID;
    allocatedAllocationElements: AllocationUnit[];
    grade: string;
    untouchableAllocations: number;
}

export const mentorLessonAllocationSize = (lesson: ProposedMentorLessonAllocation): number => {
    let size = lesson.untouchableAllocations;
    for (const elem of lesson.allocatedAllocationElements) {
        size += elem.studentIDs.length;
    }

    return size;
}

export interface AllocationParameters {
    mentorLessons: Map<MentorLessonID, ProposedMentorLessonAllocation>;
    unallocatedAllocationElements: Set<AllocationUnit>;
}

export const getUnallocatedStudentsSize = (unalloc: Set<AllocationUnit>) => unalloc.size == 0 ? 0 : Array.from(unalloc)
    .map(e => e.studentIDs.length)
    .reduce((prev, current) => prev + current);

