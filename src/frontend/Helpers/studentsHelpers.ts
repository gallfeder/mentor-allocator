import {StateProject} from "../Models/States/MallocState";
import {Course, MentorLesson, MentorLessonId, Student} from "../../shared/types";

export function isInValidMentorLesson(stateProject: StateProject, student: Student): boolean {
    return isValidMentorLessonForStudent(stateProject, student, student.mentorLessonId);
}

export function isValidMentorLessonForStudent(stateProject: StateProject, student: Student, mentorLessonId: MentorLessonId): boolean {
    if (mentorLessonId === -1) {
        return true;
    }

    const studentCourses: Course[] = Array.from(stateProject.courses.values())
        .filter((course: Course): boolean => course.students.includes(student.id));
    const studentMentorLesson: MentorLesson | undefined = stateProject.mentorLessons.get(mentorLessonId);

    const overlappingCourseIdx: number = studentCourses.findIndex((course: Course) => studentMentorLesson?.teacherId === course.teacher);
    return overlappingCourseIdx !== -1;
}