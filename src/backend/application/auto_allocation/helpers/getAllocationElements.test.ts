import {describe, expect, it} from "vitest";
import getAllocationElements from "./getAllocationElements";
import {StudentGroup, StudentGroupID, StudentID, TeacherID} from "../../../../shared/types";

describe('determines allocation elements', () => {
    it('should return none when no students are parsed', () => {
        const elems = getAllocationElements(
            new Set<StudentID>(),
            [],
            new Map<StudentID, TeacherID[]>()
        );

        expect(elems.length).toBe(0);
    });

    it('should put individual students into own allocation element', () => {
        const studentTeachers = new Map<StudentID, TeacherID[]>([
            [1, [1, 2, 3]],
            [2, [2, 3]],
            [3, [3, 4]],
            [4, []]
        ])

        const elems = getAllocationElements(
            new Set<StudentID>([1, 2, 3, 4]),
            [],
            structuredClone(studentTeachers)
        );

        expect(elems.length).toBe(4);

        for (const elem of elems) {
            expect(elem.studentIDs.length).toBe(1);
            const sID = elem.studentIDs[0];
            expect(elem.compatibleTeacherIDs).toStrictEqual(studentTeachers.get(sID));
        }
    });

    it('should handle unset student groups', () => {
        const studentTeachers = new Map<StudentID, TeacherID[]>([
            [1, [1, 2, 3]],
            [2, [2, 3]],
            [3, [3, 4]],
            [4, []]
        ])

        const elems = getAllocationElements(
            new Set<StudentID>([1, 2, 3, 4]),
            null!,
            structuredClone(studentTeachers)
        );

        expect(elems.length).toBe(4);

        for (const elem of elems) {
            expect(elem.studentIDs.length).toBe(1);
            const sID = elem.studentIDs[0];
            expect(elem.compatibleTeacherIDs).toStrictEqual(studentTeachers.get(sID));
        }
    });

    it('should create allocation elements for student groups', () => {
        const studentTeachers = new Map<StudentID, TeacherID[]>([
            [1, [1, 2, 3]],
            [2, [2, 3]],
            [3, [3, 4]],
            [4, [1, 2 , 4]]
        ]);
        const studentGroups = new Map<StudentGroupID, StudentGroup>([
            { id: 1, studentIDs: [2, 3] },
            { id: 2, studentIDs: [1, 4] },
        ].map(sg => [sg.id, sg]));
        const studentGroupTeachers = new Map<StudentGroupID, TeacherID[]>([
            [1, [3]],
            [2, [1, 2]]
        ]);

        const elems = getAllocationElements(
            new Set<StudentID>([1, 2, 3, 4]),
            Array.from(studentGroups).map(sg => sg[1]),
            structuredClone(studentTeachers)
        );

        expect(elems.length).toBe(2);

        for (const elem of elems) {
            expect(elem.studentIDs.length).toBe(2);
            const sgID = elem.studentIDs.findIndex(s => s == 2) != -1 ? 1 : 2;

            expect(elem.studentIDs).toStrictEqual(studentGroups.get(sgID)?.studentIDs);
            expect(elem.compatibleTeacherIDs).toStrictEqual(studentGroupTeachers.get(sgID));
        }
    });

    it('should create allocation elements for both students and groups', () => {
        const studentTeachers = new Map<StudentID, TeacherID[]>([
            [1, [1, 2, 3]],
            [2, [2, 3]],
            [3, [3, 4]],
            [4, [1, 2 , 4]]
        ]);

        const elems = getAllocationElements(
            new Set<StudentID>([1, 2, 3, 4]),
            [{ id: 1, studentIDs: [2, 3] }],
            structuredClone(studentTeachers)
        );

        expect(elems.length).toBe(3);

        for (const elem of elems) {
            const isStudentGroup = elem.studentIDs.length == 2;
            if (isStudentGroup) {
                expect(elem.studentIDs).toStrictEqual([2, 3]);
                expect(elem.compatibleTeacherIDs).toStrictEqual([3]);
                continue;
            }
            expect(elem.studentIDs.length).toBe(1);

            const sID = elem.studentIDs[0];
            expect(elem.compatibleTeacherIDs).toStrictEqual(studentTeachers.get(sID));
        }
    });

    it('should merge groups into single allocation element when they have overlapping members', () => {
        const studentTeachers = new Map<StudentID, TeacherID[]>([
            [1, [1, 2, 3]],
            [2, [2, 3]],
            [3, [3, 4]],
            [4, [1, 2 , 4]]
        ]);

        const elems = getAllocationElements(
            new Set<StudentID>([1, 2, 3, 4]),
            [
                { id: 1, studentIDs: [2, 3] },
                { id: 2, studentIDs: [1, 2] }
            ],
            structuredClone(studentTeachers)
        );

        expect(elems.length).toBe(2);

        for (const elem of elems) {
            const isStudentGroup = elem.studentIDs.length == 3;
            if (isStudentGroup) {
                expect(elem.studentIDs
                    .sort((a, b) => a - b)
                ).toStrictEqual([1, 2, 3]);

                expect(elem.compatibleTeacherIDs).toStrictEqual([3]);
                continue;
            }
            expect(elem.studentIDs.length).toBe(1);

            const sID = elem.studentIDs[0];
            expect(elem.compatibleTeacherIDs).toStrictEqual(studentTeachers.get(sID));
        }
    });

    it('should handle memberless student group', () => {
        const studentTeachers = new Map<StudentID, TeacherID[]>([
            [1, [1, 2, 3]],
            [2, [2, 3]],
            [3, [3, 4]],
            [4, []]
        ])

        const elems = getAllocationElements(
            new Set<StudentID>([1, 2, 3, 4]),
            [ {id: 1, studentIDs: []} ],
            structuredClone(studentTeachers)
        );

        expect(elems.length).toBe(4);

        for (const elem of elems) {
            expect(elem.studentIDs.length).toBe(1);
            const sID = elem.studentIDs[0];
            expect(elem.compatibleTeacherIDs).toStrictEqual(studentTeachers.get(sID));
        }
    });

    it('should handle student groups without any unallocated members', () => {
        const studentTeachers = new Map<StudentID, TeacherID[]>([
            [1, [1, 2, 3]],
            [2, [2, 3]],
            [3, [3, 4]],
            [4, []]
        ])

        const elems = getAllocationElements(
            new Set<StudentID>([1, 2, 3, 4]),
            [ {id: 1, studentIDs: [5, 6]} ],
            structuredClone(studentTeachers)
        );

        expect(elems.length).toBe(4);

        for (const elem of elems) {
            expect(elem.studentIDs.length).toBe(1);
            const sID = elem.studentIDs[0];
            expect(elem.compatibleTeacherIDs).toStrictEqual(studentTeachers.get(sID));
        }
    });

    it('should handle student group with and without unallocated members', () => {
        const studentTeachers = new Map<StudentID, TeacherID[]>([
            [1, [1, 2, 3]],
            [2, [2, 3]],
            [3, [3, 4]],
            [4, []]
        ])

        const elems = getAllocationElements(
            new Set<StudentID>([1, 2, 3, 4]),
            [ {id: 1, studentIDs: [4, 5]} ],
            structuredClone(studentTeachers)
        );

        expect(elems.length).toBe(4);

        for (const elem of elems) {
            expect(elem.studentIDs.length).toBe(1);
            const sID = elem.studentIDs[0];
            expect(elem.compatibleTeacherIDs).toStrictEqual(studentTeachers.get(sID));
        }
    });
});
