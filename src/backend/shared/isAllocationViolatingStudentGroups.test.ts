import {expect, describe, it} from "vitest";
import {MentorLessonID, Student, StudentID} from "../../shared/types";
import isAllocationViolatingStudentGroups from "./isAllocationViolatingStudentGroups";

const dummyStudent = (id: StudentID, ml?: MentorLessonID): Student => {
    return {
        id: id,
        name: "Test",
        surname: "Test",
        grade: "EF",
        mentorLessonId: ml ?? -1,
    };
}

describe('detect invalid allocations due to student groups', () => {
    it('should detect invalid allocation', () => {
        const b = isAllocationViolatingStudentGroups(1, [1], [
            dummyStudent(1),
            dummyStudent(2, 2),
            dummyStudent(3),
            dummyStudent(4),
            dummyStudent(5)
        ], [
            {
                id: 1,
                studentIDs: [1, 2, 3]
            }
        ]);

        expect(b).toBe(true);
    });

    it('should allow allocation if no one is allocated', () => {
        const b = isAllocationViolatingStudentGroups(1, [1, 2], [
            dummyStudent(1),
            dummyStudent(2),
            dummyStudent(3),
            dummyStudent(4),
            dummyStudent(5)
        ], [
            {
                id: 1,
                studentIDs: [1, 2, 3]
            }
        ]);

        expect(b).toBe(false);
    });

    it('should allow reallocation of every member', () => {
        const b = isAllocationViolatingStudentGroups(1, [1, 2, 3], [
            dummyStudent(1, 2),
            dummyStudent(2, 2),
            dummyStudent(3, 2),
            dummyStudent(4),
            dummyStudent(5)
        ], [
            {
                id: 1,
                studentIDs: [1, 2, 3]
            }
        ]);

        expect(b).toBe(false);
    });

    it('should allow reallocation of every member including unallocated', () => {
        const b = isAllocationViolatingStudentGroups(1, [1, 2, 3], [
            dummyStudent(1),
            dummyStudent(2, 2),
            dummyStudent(3, 2),
            dummyStudent(4),
            dummyStudent(5)
        ], [
            {
                id: 1,
                studentIDs: [1, 2, 3]
            }
        ]);

        expect(b).toBe(false);
    });

    it('should allow allocation of unallocated member into shared group', () => {
        const b = isAllocationViolatingStudentGroups(1, [1], [
            dummyStudent(1),
            dummyStudent(2, 1),
            dummyStudent(3, 1),
            dummyStudent(4),
            dummyStudent(5)
        ], [
            {
                id: 1,
                studentIDs: [1, 2, 3]
            }
        ]);

        expect(b).toBe(false);
    });

    it('should handle empty array of students to allocate', () => {
        const b = isAllocationViolatingStudentGroups(1, [], [
            dummyStudent(1),
            dummyStudent(2, 1),
            dummyStudent(3, 1),
            dummyStudent(4),
            dummyStudent(5)
        ], [
            {
                id: 1,
                studentIDs: [1, 2, 3]
            }
        ]);

        expect(b).toBe(false);
    });

    it('should handle no student groups', () => {
        const b = isAllocationViolatingStudentGroups(1, [1], [
            dummyStudent(1),
            dummyStudent(2, 1),
            dummyStudent(3, 1),
            dummyStudent(4),
            dummyStudent(5)
        ], []);

        expect(b).toBe(false);
    });
});
