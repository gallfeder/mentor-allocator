import {expect, describe, it} from "vitest";
import getSharedMentorLesson from "./getSharedMentorLesson";
import {MentorLessonID, Student, StudentID} from "../../shared/types";

const dummyStudent = (id: StudentID, ml?: MentorLessonID): Student => {
    return {
        id: id,
        name: "Test",
        surname: "Test",
        grade: "EF",
        mentorLessonId: ml ?? -1,
    };
}

describe('getSharedMentorLesson', () => {
    it('should get correct mentor lesson', () => {
        const ml = getSharedMentorLesson([
            dummyStudent(1, 1),
            dummyStudent(2, 1),
            dummyStudent(3, 1),
        ]);

        expect(ml).toBe(1);
    });

    it('should get correct mentor lesson with unallocated students', () => {
        const ml = getSharedMentorLesson([
            dummyStudent(1),
            dummyStudent(2),
            dummyStudent(3, 1),
        ]);

        expect(ml).toBe(1);
    });

    it('should get unallocated mentor lesson when everyone is unallocated', () => {
        const ml = getSharedMentorLesson([
            dummyStudent(1),
            dummyStudent(2),
            dummyStudent(3),
        ]);

        expect(ml).toBe(-1);
    });

    it('should return undefined if the students are allocated to different mentor lessons', () => {
        const ml = getSharedMentorLesson([
            dummyStudent(1, 1),
            dummyStudent(2, 2),
            dummyStudent(3, 3),
        ]);

        expect(ml).toBe(undefined);
    });

    it('should return undefined if the students are allocated to different mentor lessons with unallocated students', () => {
        const ml = getSharedMentorLesson([
            dummyStudent(1, 1),
            dummyStudent(2, 2),
            dummyStudent(3),
        ]);

        expect(ml).toBe(undefined);
    });

    it('should handle empty array', () => {
        const ml = getSharedMentorLesson([]);

        expect(ml).toBe(-1);
    });
});