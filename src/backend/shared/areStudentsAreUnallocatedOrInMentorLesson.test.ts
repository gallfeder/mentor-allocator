import {expect, describe, it} from "vitest";
import {MentorLessonID, Student, StudentID} from "../../shared/types";
import areStudentsAreUnallocatedOrInMentorLesson from "./areStudentsAreUnallocatedOrInMentorLesson";

const dummyStudent = (id: StudentID, ml?: MentorLessonID): Student => {
    return {
        id: id,
        name: "Test",
        surname: "Test",
        grade: "EF",
        mentorLessonId: ml ?? -1,
    };
}


describe('check whether students are in specific mentor lesson or unallocated', () => {
    it('should correctly identify that everyone is in the same lesson', () => {
        expect(areStudentsAreUnallocatedOrInMentorLesson(
            [
                dummyStudent(1, 1),
                dummyStudent(2, 1),
                dummyStudent(3, 1),
            ],
            1
        )).toBe(true)
    });

    it('should correctly identify that everyone is in the same lesson or unallocated', () => {
        expect(areStudentsAreUnallocatedOrInMentorLesson(
            [
                dummyStudent(1, 1),
                dummyStudent(2, 1),
                dummyStudent(3),
            ],
            1
        )).toBe(true)
    });

    it('should correctly identify that someone is not in the same lesson', () => {
        expect(areStudentsAreUnallocatedOrInMentorLesson(
            [
                dummyStudent(1, 1),
                dummyStudent(2, 2),
                dummyStudent(3, 1),
            ],
            1
        )).toBe(false)
    });

    it('should correctly identify that someone is not in the same lesson with unallocated student', () => {
        expect(areStudentsAreUnallocatedOrInMentorLesson(
            [
                dummyStudent(1, 1),
                dummyStudent(2, 2),
                dummyStudent(3),
            ],
            1
        )).toBe(false)
    });

    it('should handle empty array', () => {
        expect(areStudentsAreUnallocatedOrInMentorLesson(
            [],
            1
        )).toBe(true)
    });
});
