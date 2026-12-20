import {AllocationUnit, MentorLessonId, Student, StudentId} from "../../shared/types";
import {StateProject} from "../Contexts/Malloc/States/MallocState";

export function getFilteredStudentsFromAllocationUnit(stateProject: StateProject, allocationUnit: AllocationUnit,
                                                      filterMentorLessonId: MentorLessonId | undefined, gradeFilter: string | undefined): Student[] {
    return allocationUnit.studentIDs.filter((studentId: StudentId) => {
        const student: Student | undefined = stateProject.students.get(studentId);
        if (!student) {
            return false;
        }

        const fulfillsMentorLessonFilter: boolean = filterMentorLessonId === undefined || student.mentorLessonId === filterMentorLessonId;
        const fulfillsGradeFilter: boolean = gradeFilter === undefined || student.grade === gradeFilter;
        return fulfillsMentorLessonFilter && fulfillsGradeFilter;
    }).map((studentId: StudentId) => {
        return stateProject.students.get(studentId)!;
    });
}

export function getFilteredStudentsPerAllocationUnit(stateProject: StateProject, allocationUnits: AllocationUnit[],
    filterMentorLessonId?: MentorLessonId, gradeFilter?: string, additionalFilterCallback?: (unitStudents: Student[]) => boolean): Map<AllocationUnit, Student[]> {

    const entries: [AllocationUnit, Student[]][] = Array.from(allocationUnits.values()).map((allocationUnit: AllocationUnit): [AllocationUnit, Student[]] => {
        const unitStudents: Student[] = getFilteredStudentsFromAllocationUnit(stateProject, allocationUnit, filterMentorLessonId, gradeFilter);

        if (additionalFilterCallback && !additionalFilterCallback(unitStudents)) {
            return [allocationUnit, []];
        }

        return [allocationUnit, unitStudents];
    });

    return new Map<AllocationUnit, Student[]>(entries);

}

export function getFilteredStudentsPerAllocationUnitSortNumber([_, aStudents]: [AllocationUnit, Student[]], [__, bStudents]: [AllocationUnit, Student[]]): number {
    const aIsGroup: boolean = aStudents.length > 1;
    const bIsGroup: boolean = bStudents.length > 1;

    if (aIsGroup !== bIsGroup) {
        return aIsGroup ? -1 : 1;
    }

    if (aIsGroup && bIsGroup && aStudents.length !== bStudents.length) {
        return bStudents.length - aStudents.length;
    }

    return getFilteredStudentsPerAllocationUnitSortNumberByName([_, aStudents], [__, bStudents]);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function getFilteredStudentsPerAllocationUnitSortNumberByName([_, aStudents]: [AllocationUnit, Student[]], [__, bStudents]: [AllocationUnit, Student[]]): number {
    const aSurname: string = aStudents[0]?.surname ?? "";
    const bSurname: string = bStudents[0]?.surname ?? "";

    return aSurname.localeCompare(bSurname);
}