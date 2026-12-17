import {AllocationUnit, AllocationUnitId, MentorLessonId, Student, StudentId} from "../../shared/types";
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
    filterMentorLessonId?: MentorLessonId, gradeFilter?: string, additionalFilterCallback?: (unitStudents: Student[]) => boolean): Map<AllocationUnitId, Student[]> {

    const entries: [AllocationUnitId, Student[]][] = Array.from(allocationUnits.values()).map((allocationUnit: AllocationUnit): [AllocationUnitId, Student[]] => {
        const unitStudents: Student[] = getFilteredStudentsFromAllocationUnit(stateProject, allocationUnit, filterMentorLessonId, gradeFilter);

        if (additionalFilterCallback && !additionalFilterCallback(unitStudents)) {
            return [allocationUnit.id, []];
        }

        return [allocationUnit.id, unitStudents];
    });

    return new Map<AllocationUnitId, Student[]>(entries);

}