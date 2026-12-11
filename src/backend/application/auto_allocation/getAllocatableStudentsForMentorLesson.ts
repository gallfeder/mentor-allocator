import {MentorLessonID, Student, StudentID, TeacherID} from "../../../shared/types";
import {ProposedMentorLessonAllocation} from "./shared";
import getPossibleMentorLessonTeachersInGrade from "./getPossibleMentorLessonTeachersInGrade";

export default function (mentorLesson: ProposedMentorLessonAllocation, teacherStudents: Map<TeacherID, StudentID[]>, unallocatedStudents: Set<StudentID>, students: Map<StudentID, Student>, studentTeachers: Map<StudentID, TeacherID[]>, mentorLessons?: Map<MentorLessonID, ProposedMentorLessonAllocation>): StudentID[] {
    const studentIDs = teacherStudents.get(mentorLesson.teacherID);
    if (!studentIDs) {
        return [];
    }

    const possibleStudents = studentIDs.filter(s => {
        if (!unallocatedStudents.has(s)) {
            return false;
        }
        const student = students.get(s);
        if (!student) {
            return false;
        }
        return student.grade == mentorLesson.grade
    })
    if (!mentorLesson) {
        return possibleStudents;
    }

    return possibleStudents.sort((aSID, bSID): number => {
        if (!mentorLessons) {
            return 0;
        }
        const possibleTeachers = getPossibleMentorLessonTeachersInGrade(mentorLessons, mentorLesson.grade);

        const aTeachers = studentTeachers.get(aSID)?.filter(teacher => possibleTeachers.has(teacher)) ?? [];
        const bTeachers = studentTeachers.get(bSID)?.filter(teacher => possibleTeachers.has(teacher)) ?? [];

        return aTeachers.length - bTeachers.length;
    });
}