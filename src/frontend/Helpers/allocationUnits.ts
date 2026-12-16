import {AllocationUnit, MentorLessonId, Student, StudentId} from "../../shared/types";
import {StateProject} from "../Contexts/Malloc/States/MallocState";

export function getFilteredStudentsFromAllocationUnit(stateProject: StateProject, allocationUnit: AllocationUnit,
                                                      filterMentorLessonId: MentorLessonId | undefined, gradeFilter: string | undefined): Student[] {
    if (stateProject) {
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
    } else {
        return [];
    }
}