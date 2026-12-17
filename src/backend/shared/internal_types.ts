import {Course, MentorLesson, MentorLessonID, Student, StudentGroup, StudentID, Teacher} from "../../shared/types";

export interface ImportedData {
    students: Student[];
    teacher: Teacher[];
    courses: Course[];
    mentorLessons: MentorLesson[];
    studentGroups: StudentGroup[];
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
    studentGroups: StudentGroup[];
    lastEdit: number;
    archived: boolean;
}
