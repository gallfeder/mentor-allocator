import {FormattedData, ProposedMentorLessonAllocation} from "../shared";
import {MentorLessonID, Project, StudentID} from "../../../../shared/types";
import getStudentDataFromCourses from "./getStudentDataFromCourses";

export default function (project: Project): FormattedData {
    const mentorLessons = new Map<MentorLessonID, ProposedMentorLessonAllocation>(project.mentorLessons.map(m => [
        m.id,
        {
            mentorLessonID: m.id,
            teacherID: m.teacherId,
            allocatedAllocationElements: [],
            grade: m.grade,
            untouchableAllocations: 0,
        }
    ]));
    const unallocatedStudents = new Set<StudentID>();

    for (const s of project.students) {
        if (s.mentorLessonId == -1) {
            unallocatedStudents.add(s.id);
            continue;
        }
        const allocatedTo = mentorLessons.get(s.mentorLessonId);
        if (!allocatedTo) {
            continue;
        }
        allocatedTo.untouchableAllocations++;
    }
    const grades = Array.from(new Set<string>(project.mentorLessons.map(ml => ml.grade)));
    const targetStudentsPerLesson = new Map<string, number>(
        grades.map(grade => [
            grade,
            Math.ceil(project.students.filter(s => s.grade == grade).length / project.mentorLessons.filter(s => s.grade == grade).length)
        ])
    );
    const {studentTeachers, teacherStudents} = getStudentDataFromCourses(project.courses, unallocatedStudents);


    for (const student of unallocatedStudents) {
        const teacherIDs = studentTeachers.get(student);
        if (!teacherIDs || teacherIDs.length == 0) {
            unallocatedStudents.delete(student);
        }
    }

    return {
        mentorLessons,
        unallocatedStudents,
        targetStudentsPerLesson,
        studentTeachers,
        teacherStudents,
    };
}
