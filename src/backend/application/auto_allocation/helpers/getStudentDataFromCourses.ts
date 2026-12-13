import {Course, StudentID, TeacherID} from "../../../../shared/types";
import {StudentDataReturnType} from "../shared";

export default function (courses: Course[], students = new Set<StudentID>()): StudentDataReturnType {
    const data: StudentDataReturnType = {
        studentTeachers: new Map<StudentID, TeacherID[]>(),
        teacherStudents: new Map<TeacherID, StudentID[]>(),
    }

    for (const course of courses) {
        if (course.students.length == 0) {
            continue;
        }

        for (const sID of course.students) {
            if (!students.has(sID)) {
                continue;
            }

            const st = data.studentTeachers.get(sID);
            if (!st) {
                data.studentTeachers.set(sID, [course.teacher]);
            } else {
                st.push(course.teacher);
            }

            const t = data.teacherStudents.get(course.teacher);
            if (!t) {
                data.teacherStudents.set(course.teacher, [sID]);
            } else {
                t.push(sID);
            }
        }
    }
    return data;
}