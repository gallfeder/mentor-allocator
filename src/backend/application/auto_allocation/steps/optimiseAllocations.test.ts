import {describe, expect, it} from "vitest";
import {
    AllocationElement,
    AllocationParameters,
    mentorLessonAllocationSize,
    ProposedMentorLessonAllocation
} from "../shared";
import {MentorLessonID, StudentID, TeacherID} from "../../../../shared/types";
import optimiseAllocations from "./optimiseAllocations";

const studentsAssignedInGrade = (mentorLessons: Map<MentorLessonID, ProposedMentorLessonAllocation>, grade: string) => {
    const eligibleLessons = Array.from(mentorLessons)
        .filter(([, ml]) => ml.grade == grade)

    if (eligibleLessons.length == 0) {
        return 0;
    }

    return eligibleLessons
        .map(([, ml]) => mentorLessonAllocationSize(ml))
        .reduce((p, c) => p + c);
}

const dummyML = (i: number, allocated?: AllocationElement[], grade?: string): ProposedMentorLessonAllocation => {
    return {
        allocatedAllocationElements: allocated ?? [],
        grade: grade ?? "EF",
        mentorLessonID: i,
        teacherID: i,
        untouchableAllocations: i
    };
}

let aeCount = 0;
const dummyAE = (students: StudentID[], teachers: TeacherID[]): AllocationElement => {
    return {
        id: aeCount++,
        studentIDs: students,
        compatibleTeacherIDs: teachers
    }
}

describe('optimise allocations', () => {
    it('should handle no mentor lessons', () => {

    });

    const allocationTeachers = new Map<number, number[]>([
        [0, [1, 2, 3, 4]],
        [1, [1, 3, 5]],
        [2, [1, 2, 4, 5]],
        [3, [1, 3, 4]],
        [4, [1, 2, 3]],
        [5, [0, 1, 2]],
        [6, [1, 2, 3, 4]]
    ])

    const originalAP: AllocationParameters = {
        mentorLessons: new Map<MentorLessonID, ProposedMentorLessonAllocation>([
            dummyML(1, [
                dummyAE([1, 2], allocationTeachers.get(0) ?? []),
                dummyAE([3], allocationTeachers.get(1) ?? [])
            ]), // 4
            dummyML(2, [
                dummyAE([4], allocationTeachers.get(2) ?? []),
            ]), // 3
            dummyML(3, [
                dummyAE([5], allocationTeachers.get(3) ?? []),
                dummyAE([6], allocationTeachers.get(4) ?? [])
            ]), // 5
            dummyML(0, [
                dummyAE([7], allocationTeachers.get(5) ?? []),
            ], "Q1") // 5
        ].map(ml => [ml.mentorLessonID, ml])),
        unallocatedAllocationElements: new Set<AllocationElement>(),
    }
    const targetStudentsPerLesson: Map<string, number> = new Map<string, number>([["EF", 4], ["Q1", 1]]);

    it('should only modify mentor lesson allocations', () => {
        const optimised = optimiseAllocations(originalAP, targetStudentsPerLesson);

        for (const [mlID, ml] of originalAP.mentorLessons) {
            const oML = optimised.mentorLessons.get(mlID);
            expect(oML).toBeDefined();

            expect(ml.mentorLessonID).toBe(oML!.mentorLessonID)
            expect(ml.grade).toBe(oML!.grade)
            expect(ml.teacherID).toBe(oML!.teacherID)
            expect(ml.untouchableAllocations).toBe(oML!.untouchableAllocations)
        }

        for (const [mlID, ml] of optimised.mentorLessons) {
            const oML = originalAP.mentorLessons.get(mlID);
            expect(oML).toBeDefined();

            expect(ml.mentorLessonID).toBe(oML!.mentorLessonID)
            expect(ml.grade).toBe(oML!.grade)
            expect(ml.teacherID).toBe(oML!.teacherID)
            expect(ml.untouchableAllocations).toBe(oML!.untouchableAllocations)
        }
    });

    it('should not touch original allocation parameters', () => {
        const original = structuredClone(originalAP);
        optimiseAllocations(originalAP, targetStudentsPerLesson);

        const parsed = JSON.stringify(originalAP);
        const copied = JSON.stringify(original);

        expect(parsed).toBe(copied);
    });

    it('should not unallocate', () => {
        const optimised = optimiseAllocations(originalAP, targetStudentsPerLesson);

        expect(
            studentsAssignedInGrade(optimised.mentorLessons, "EF"),
            `number of students allocated after optimisation should not be less than before`
        ).toBeGreaterThanOrEqual(studentsAssignedInGrade(originalAP.mentorLessons, "EF"));
    });

    it('should not exceed target students', () => {
        const optimised = optimiseAllocations(originalAP, targetStudentsPerLesson);

        for (const [,ml] of optimised.mentorLessons) {
            const size = mentorLessonAllocationSize(ml);
            const target = targetStudentsPerLesson.get(ml.grade) ?? 0
            expect(
                size,
                `Mentor lesson size exceeds target size or mentor lesson ${ml.mentorLessonID}. Allocated: ${ml.allocatedAllocationElements.map(m => m.studentIDs)}`
            ).toBeLessThanOrEqual(target);
        }
    });

    it('should not assign allocation elements or students more than once', () => {
        const optimised = optimiseAllocations(originalAP, targetStudentsPerLesson);

        const students = new Set<StudentID>([1, 2, 3, 4, 5, 6, 7]);

        for (const [, ml] of optimised.mentorLessons) {
            for (const elem of ml.allocatedAllocationElements) {
                for (const sID of elem.studentIDs) {
                    expect(students).toContain(sID)
                    students.delete(sID);
                }
            }
        }

        expect(students.size).toBe(0);
    });

    it('should allocate only to compatible teachers', () => {
        const optimised = optimiseAllocations(originalAP, targetStudentsPerLesson);

        for (const [, ml] of optimised.mentorLessons) {
            for (const elem of ml.allocatedAllocationElements) {
                expect(elem.compatibleTeacherIDs).toContain(ml.teacherID);
                expect(allocationTeachers.get(elem.id) ?? []).toContain(ml.teacherID);
            }
        }
    });

    it('should not reallocate across grades', () => {
        const optimised = optimiseAllocations(originalAP, targetStudentsPerLesson);

        for (const [, ml] of optimised.mentorLessons) {
            for (const elem of ml.allocatedAllocationElements) {
                expect(ml.grade, `Allocated element ${elem.id} to lesson ${ml.mentorLessonID} and thus across grades`).toBe(elem.id == 5 ? "Q1" : "EF");
            }
        }
    });

    it('should not assign unassignable allocation elements', () => {
        const optimised = optimiseAllocations({
            mentorLessons: originalAP.mentorLessons,
            unallocatedAllocationElements: new Set<AllocationElement>([dummyAE([8], [])])
        }, targetStudentsPerLesson);

        expect(optimised.unallocatedAllocationElements.size).toBe(1);
    });

    it('should add unallocated allocation elements if possible', () => {
        const optimised = optimiseAllocations({
            mentorLessons: originalAP.mentorLessons,
            unallocatedAllocationElements: new Set<AllocationElement>([dummyAE([8], allocationTeachers.get(6) ?? [])])
        }, targetStudentsPerLesson);

        expect(optimised.unallocatedAllocationElements.size).toBe(0);
    });

    it('should not allocate across grades', () => {
        const optimised = optimiseAllocations({
            mentorLessons: originalAP.mentorLessons,
            unallocatedAllocationElements: new Set<AllocationElement>([dummyAE([8], [0])])
        }, targetStudentsPerLesson);

        expect(optimised.unallocatedAllocationElements.size).toBe(1);

        for (const [, ml] of optimised.mentorLessons) {
            for (const elem of ml.allocatedAllocationElements) {
                expect(ml.grade, `Allocated element ${elem.id} to lesson ${ml.mentorLessonID} and thus across grades`).toBe(elem.id == 5 ? "Q1" : "EF");
            }
        }
    });
});