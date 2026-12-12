import {MentorLessonID, StudentID, TeacherID} from "../../../shared/types";

export interface ProposedMentorLessonAllocation {
    mentorLessonID: MentorLessonID;
    teacherID: TeacherID;
    allocatedAllocationElements: AllocationElement[];
    grade: string;
    untouchableAllocations: number;
}

export interface StudentDataReturnType {
    studentTeachers: Map<StudentID, TeacherID[]>;
    teacherStudents: Map<TeacherID, StudentID[]>;
}

export interface FormattedData {
    mentorLessons: Map<number, ProposedMentorLessonAllocation>
    unallocatedStudents: Set<number>
    targetStudentsPerLesson: Map<string, number>
    studentTeachers: Map<number, number[]>
    teacherStudents: Map<number, number[]>
}

export const mentorLessonAllocationSize = (lesson: ProposedMentorLessonAllocation): number => {
    let size = lesson.untouchableAllocations;
    for (const elem of lesson.allocatedAllocationElements) {
        size += elem.studentIDs.length;
    }

    return size;
}

export interface AllocationElement {
    id: number;
    studentIDs: StudentID[];
    compatibleTeacherIDs: TeacherID[];
}
