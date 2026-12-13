import {StudentGroup, StudentID, TeacherID} from "../../../../shared/types";
import {AllocationElement} from "../shared";

export default function (includedStudents: Set<StudentID>, studentGroups: StudentGroup[], studentTeachers: Map<StudentID, TeacherID[]>): AllocationElement[] {
    const unassignedStudents = new Set<StudentID>(includedStudents);
    const assignedStudents = new Set<StudentID>();
    const elems: AllocationElement[] = [];
    let n = 0;

    for (const group of (studentGroups ?? [])) {
        let effectiveSize = 0;
        for (const sID of group.studentIDs) {
            if (includedStudents.has(sID)) {
                effectiveSize++;
            }
        }

        if (effectiveSize == 0) {
            continue;
        }

        let elem: AllocationElement = {
            id: n++,
            studentIDs: [],
            compatibleTeacherIDs: studentTeachers.get(group.studentIDs[0]) ?? [],
        };
        let alreadyPresent = false;
        for (const sID of group.studentIDs) {
            if (!includedStudents.has(sID)) {
                continue;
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
                    .intersection(new Set<TeacherID>(studentTeachers.get(sID)))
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
            compatibleTeacherIDs: studentTeachers.get(sID) ?? [],
        });
    }

    return elems;
}