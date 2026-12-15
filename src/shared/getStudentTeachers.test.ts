import {describe, expect, it} from "vitest";
import {Course, StudentID, TeacherID} from "./types";
import getStudentTeachers from "./getStudentTeachers";

const dummyCourse = (i: number, students: StudentID[]): Course => {
    return {
        grade: "EF",
        id: i,
        name: `Test Course ${i}`,
        students: students,
        teacher: i
    }
}

describe('get student teachers', () => {
    it('should handle empty courses array', () => {
        const studentTeachers = getStudentTeachers([

        ]);

        expect(studentTeachers.size).toBe(0);
    });

    it('should extract student courses correctly', () => {
        const key = new Map<StudentID, TeacherID[]>([
            [1, [1, 3]],
            [2, [1, 2, 3]],
            [3, [1, 4]],
            [4, [1, 2, 3, 4]]
        ]);

        const studentTeachers = getStudentTeachers([
            dummyCourse(1, [1, 2, 3, 4]),
            dummyCourse(2, [2, 4]),
            dummyCourse(3, [1, 2, 4]),
            dummyCourse(4, [3, 4]),
        ]);

        expect(studentTeachers.size).toBe(4);

        for (const [sID, teachers] of studentTeachers) {
            expect(teachers.sort(), `Extract teachers for student ${sID}`).toEqual(key.get(sID)!.sort());
        }
    });

    it('should include the same teacher only once per student', () => {
        const key = new Map<StudentID, TeacherID[]>([
            [1, [1, 3]],
            [2, [1, 2, 3]],
            [3, [1, 4]],
            [4, [1, 2, 3, 4]]
        ]);

        const studentTeachers = getStudentTeachers([
            dummyCourse(1, [1, 2, 3, 4]),
            dummyCourse(2, [2, 4]),
            dummyCourse(3, [1, 2, 4]),
            dummyCourse(4, [3, 4]),
            {
                id: 5,
                grade: "EF",
                name: "Test course 5",
                teacher: 3,
                students: [1, 2]
            }
        ]);

        expect(studentTeachers.size).toBe(4);

        for (const [sID, teachers] of studentTeachers) {
            expect(teachers.sort(), `Extract teachers for student ${sID}`).toEqual(key.get(sID)!.sort());
        }
    });

    it('should only include includedStudents if provided', () => {
        const key = new Map<StudentID, TeacherID[]>([
            [1, [1, 3]],
            [2, [1, 2]],
            [3, [1, 4]],
            [4, [1, 2, 3, 4]]
        ]);

        const studentTeachers = getStudentTeachers([
            dummyCourse(1, [1, 2, 3, 4]),
            dummyCourse(2, [2, 4]),
            dummyCourse(3, [1, 2, 4]),
            dummyCourse(4, [3, 4]),
        ], new Set<StudentID>([1, 3]));

        expect(studentTeachers.size).toBe(2);

        for (const [sID, teachers] of studentTeachers) {
            expect(teachers.sort(), `Extract teachers for student ${sID}`).toEqual(key.get(sID)!.sort());
        }
    });
});