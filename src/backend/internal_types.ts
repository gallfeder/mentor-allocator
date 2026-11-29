import {Course, MentorLesson, MentorLessonID, ProjectID, Student, StudentID, Teacher} from "../shared/types";

export interface ImportedData {
    students: Student[];
    teacher: Teacher[];
    courses: Course[];
    mentorLessons: MentorLesson[];
}

export interface StudentAllocation {
    student: StudentID
    allocation: MentorLessonID
}

export interface StoredProject {
    name: string;
    dataVersion: number;
    students: Student[];
    courses: Course[];
    teachers: Teacher[];
    mentorLessons: MentorLesson[];
    lastEdit: number;
}
