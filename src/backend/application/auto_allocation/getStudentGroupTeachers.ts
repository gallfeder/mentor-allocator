import {StudentGroup, StudentGroupID, StudentID, TeacherID} from "../../../shared/types";


export default function (studentGroups: StudentGroup[], studentTeachers: Map<StudentID, TeacherID[]>): Map<StudentGroupID, TeacherID[]> {
    if (studentGroups == null || studentGroups.length == 0) {
        return new Map<StudentGroupID, TeacherID[]>();
    }

    const studentGroupTeachers = new Map<StudentGroupID, TeacherID[]>();

    for (const group of studentGroups) {
        let sharedTeachers = new Set<TeacherID>(studentTeachers.get(group.studentIDs[0]));

        for (let i = 1; i < group.studentIDs.length; i++) {
            sharedTeachers = sharedTeachers.intersection(new Set<TeacherID>(studentTeachers.get(group.studentIDs[i])));
        }
        studentGroupTeachers.set(group.id, Array.from(sharedTeachers));
    }

    return studentGroupTeachers

}