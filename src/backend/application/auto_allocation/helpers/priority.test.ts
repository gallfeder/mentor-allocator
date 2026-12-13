import {describe, expect, it} from "vitest";
import {getHighestPriorityMentorLesson} from "./priority";
import {ProposedMentorLessonAllocation} from "../shared";
import {MentorLessonID} from "../../../../shared/types";

describe('get mentor lesson with most priority', () => {
    it('should handle no mentor lessons', () => {
        const ml = getHighestPriorityMentorLesson(
            new Map<MentorLessonID, ProposedMentorLessonAllocation>(),
            1,
            new Map<string, number>([["EF", 10]]),
            (ml: ProposedMentorLessonAllocation) => ml.mentorLessonID
        );

        expect(ml).toBeUndefined();
    });

    it('should handle no unallocated students', () => {
        const mentorLessons: ProposedMentorLessonAllocation[] = [
            {
                mentorLessonID: 1,
                teacherID: 1,
                allocatedAllocationElements: [],
                grade: "EF",
                untouchableAllocations: 0
            },
            {
                mentorLessonID: 2,
                teacherID: 2,
                allocatedAllocationElements: [],
                grade: "EF",
                untouchableAllocations: 0
            }
        ];

        const ml = getHighestPriorityMentorLesson(
            new Map<MentorLessonID, ProposedMentorLessonAllocation>(mentorLessons.map(ml => [ml.mentorLessonID, ml])),
            0,
            new Map<string, number>([["EF", 10]]),
            () => 0
        );

        expect(ml).toBeUndefined();
    });

    it('should filter out mentor lessons without any allocation possibilities', () => {
        const mentorLessons: ProposedMentorLessonAllocation[] = [
            {
                mentorLessonID: 1,
                teacherID: 1,
                allocatedAllocationElements: [],
                grade: "EF",
                untouchableAllocations: 0
            },
            {
                mentorLessonID: 2,
                teacherID: 2,
                allocatedAllocationElements: [],
                grade: "EF",
                untouchableAllocations: 0
            }
        ];

        const ml = getHighestPriorityMentorLesson(
            new Map<MentorLessonID, ProposedMentorLessonAllocation>(mentorLessons.map(ml => [ml.mentorLessonID, ml])),
            1,
            new Map<string, number>([["EF", 10]]),
            (ml: ProposedMentorLessonAllocation) => ml.mentorLessonID - 1
        );

        expect(ml?.mentorLessonID).toBe(2);
    });

    it('should handle full mentor lessons', () => {
        const mentorLessons: ProposedMentorLessonAllocation[] = [
            {
                mentorLessonID: 1,
                teacherID: 1,
                allocatedAllocationElements: [],
                grade: "EF",
                untouchableAllocations: 10
            },
            {
                mentorLessonID: 2,
                teacherID: 2,
                allocatedAllocationElements: [],
                grade: "EF",
                untouchableAllocations: 10
            }
        ];

        const ml = getHighestPriorityMentorLesson(
            new Map<MentorLessonID, ProposedMentorLessonAllocation>(mentorLessons.map(ml => [ml.mentorLessonID, ml])),
            3,
            new Map<string, number>([["EF", 10]]),
            (ml: ProposedMentorLessonAllocation) => ml.mentorLessonID
        );

        expect(ml?.mentorLessonID).toBe(1);
    });

    it('should prioritise non full mentor lessons', () => {
        const mentorLessons: ProposedMentorLessonAllocation[] = [
            {
                mentorLessonID: 1,
                teacherID: 1,
                allocatedAllocationElements: [],
                grade: "EF",
                untouchableAllocations: 10
            },
            {
                mentorLessonID: 2,
                teacherID: 2,
                allocatedAllocationElements: [],
                grade: "EF",
                untouchableAllocations: 9
            }
        ];

        const ml = getHighestPriorityMentorLesson(
            new Map<MentorLessonID, ProposedMentorLessonAllocation>(mentorLessons.map(ml => [ml.mentorLessonID, ml])),
            3,
            new Map<string, number>([["EF", 10]]),
            (ml: ProposedMentorLessonAllocation) => ml.mentorLessonID
        );

        expect(ml?.mentorLessonID).toBe(2);
    });
});