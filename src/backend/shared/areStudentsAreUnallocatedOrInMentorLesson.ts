import {MentorLessonID, Student} from "../../shared/types";

export default function (students: Student[], mentorLesson: MentorLessonID): boolean {
    for (const student of students) {
        if (student.mentorLessonId != -1 && student.mentorLessonId != mentorLesson) {
            return false;
        }
    }

    return true;
}
