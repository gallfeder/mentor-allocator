import {MentorLessonID, StudentID, TeacherID} from "../../../shared/types";

export interface ProposedMentorLessonAllocation {
    mentorLessonID: MentorLessonID;
    teacherID: TeacherID;
    studentIDs: StudentID[];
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

export interface ProposedMentorLessonAllocation {
    mentorLessonID: MentorLessonID;
    teacherID: TeacherID;
    studentIDs: StudentID[];
    grade: string;
    untouchableAllocations: number;
}

export const mentorLessonAllocationSize = (lesson: ProposedMentorLessonAllocation): number => {
    return lesson.untouchableAllocations + lesson.studentIDs.length;
}
