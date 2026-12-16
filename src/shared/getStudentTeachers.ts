import {Course, StudentID, TeacherID} from "./types";

export default function (courses: Course[], includeStudents?: Set<StudentID>): Map<StudentID, TeacherID[]> {
    const studentTeachers = new Map<StudentID, Set<TeacherID>>();

    for (const course of courses) {
        if (course.students.length == 0) {
            continue;
        }

        for (const sID of course.students) {
            if (includeStudents && !includeStudents.has(sID)) {
                continue;
            }

            const st = studentTeachers.get(sID);
            if (!st) {
                studentTeachers.set(sID, new Set<TeacherID>([course.teacher]));
            } else {
                st.add(course.teacher);
            }
        }
    }

    return new Map<StudentID, TeacherID[]>(Array.from(studentTeachers).map(([sID, teachers]) => [sID, Array.from(teachers)]));
}