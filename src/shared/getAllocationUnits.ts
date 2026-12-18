import {AllocationUnit, StudentGroup, StudentID, TeacherID} from "./types";

export default function (
    includedStudentIDs: Set<StudentID>,
    studentGroups: StudentGroup[],
    studentIDTeachers: Map<StudentID, TeacherID[]>,
    studentIDGrade?: Map<StudentID, string>,
): AllocationUnit[] {
    const unassignedStudents = new Set<StudentID>(includedStudentIDs);
    const assignedStudents = new Set<StudentID>();
    const elems: AllocationUnit[] = [];
    let n = 0;

    for (const group of (studentGroups ?? [])) {
        let effectiveSize = 0;
        for (const sID of group.studentIDs) {
            if (includedStudentIDs.has(sID)) {
                effectiveSize++;
            }
        }

        if (effectiveSize == 0) {
            continue;
        }

        let elem: AllocationUnit = {
            id: n++,
            studentIDs: [],
            compatibleTeacherIDs: studentIDTeachers.get(group.studentIDs[0]) ?? [],
            grade: undefined,
        };
        let alreadyPresent = false;
        for (const sID of group.studentIDs) {
            if (!includedStudentIDs.has(sID)) {
                continue;
            }
            if (studentIDGrade && !elem.grade) {
                elem.grade = studentIDGrade.get(sID);
            }

            if (assignedStudents.has(sID)) {
                const presentElem = elems.find(el => el.studentIDs.findIndex(s => s == sID) != -1);
                if (!presentElem) {
                    continue;
                }

                presentElem.studentIDs.push(...elem.studentIDs);
                presentElem.compatibleTeacherIDs = Array.from(
                    new Set<TeacherID>(presentElem.compatibleTeacherIDs)
                        .intersection(new Set<TeacherID>(elem.compatibleTeacherIDs))
                );
                elem = presentElem;
                alreadyPresent = true;
                continue;
            }
            elem.studentIDs.push(sID);
            elem.compatibleTeacherIDs = Array.from(
                new Set<TeacherID>(elem.compatibleTeacherIDs)
                    .intersection(new Set<TeacherID>(studentIDTeachers.get(sID)))
            );

            assignedStudents.add(sID);
            unassignedStudents.delete(sID);
        }

        if (!alreadyPresent) {
            elems.push(elem);
        }
    }

    for (const sID of unassignedStudents) {
        assignedStudents.add(sID);
        unassignedStudents.delete(sID);

        elems.push({
            id: n++,
            studentIDs: [sID],
            compatibleTeacherIDs: studentIDTeachers.get(sID) ?? [],
            grade: studentIDGrade?.get(sID),
        });
    }

    return elems;
}