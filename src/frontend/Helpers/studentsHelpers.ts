import {StateProject} from "../Contexts/Malloc/States/MallocState";
import {Course, MentorLesson, MentorLessonId, Student, TeacherId} from "../../shared/types";

export function isInValidMentorLesson(stateProject: StateProject, student: Student): boolean {
    return isValidMentorLessonForStudent(stateProject, student, student.mentorLessonId);
}

export function isValidMentorLessonForStudent(stateProject: StateProject, student: Student, mentorLessonId: MentorLessonId): boolean {
    if (mentorLessonId === -1) {
        return true;
    }

    const studentMentorLesson: MentorLesson | undefined = stateProject.mentorLessons.get(mentorLessonId);
    if (!studentMentorLesson) {
        return true;
    }

    return isValidTeacherForStudent(stateProject, student, studentMentorLesson?.teacherId);
}

export function isValidTeacherForStudent(stateProject: StateProject, student: Student, teacherId: TeacherId): boolean {
    if (teacherId === -1) {
        return true;
    }

    const studentCourses: Course[] = Array.from(stateProject.courses.values())
        .filter((course: Course): boolean => course.students.includes(student.id));

    const overlappingCourseIdx: number = studentCourses.findIndex((course: Course) => teacherId === course.teacher);
    return overlappingCourseIdx !== -1;
}