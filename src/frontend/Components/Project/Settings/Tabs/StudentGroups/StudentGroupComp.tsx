import {ProjectId, StudentGroup, StudentId} from "../../../../../../shared/types";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import deleteIcon from "../../../../../public/trashcan.svg";
import {useMallocDispatch} from "../../../../../Models/States/Hooks";
import {useParams} from "react-router-dom";
import {useState} from "react";
import StudentGroupStudentsSelectorComp from "./StudentGroupStudentsSelectorComp";
import {GetTranslatedSignature} from "../../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../../Contexts/Language/Hooks";

interface Props {
    studentGroup: StudentGroup;
}

const StudentGroupComp = (props: Props) => {

    const { projectId } = useParams();
    const getTranslated: GetTranslatedSignature = useTranslation();

    const mallocDispatch = useMallocDispatch();

    const [isAddingStudents, setIsAddingStudents] = useState<boolean>(false);
    const [isDeleting, setIsDeleting] = useState<boolean>(false);

    async function onAllocate(studentIds: StudentId[]) {
        const addStudentIds: StudentId[] = studentIds.filter((studentId: StudentId) => !props.studentGroup.studentIDs.includes(studentId));
        const removeStudentIds: StudentId[] = props.studentGroup.studentIDs.filter((studentId: StudentId) => !studentIds.includes(studentId));

        const oldStudentIds: StudentId[] = props.studentGroup.studentIDs;

        mallocDispatch!({ type: "SET_STUDENTS_IN_STUDENTS_GROUP", payload: {
            projectId: projectId as ProjectId,
            studentGroupId: props.studentGroup.id,
            studentIds: studentIds
        } });

        const studentGroup: StudentGroup | undefined = await window.electronAPI.editStudentGroup(projectId as ProjectId,
            props.studentGroup.id, addStudentIds, removeStudentIds, true);
        if (studentGroup) {
            setIsAddingStudents(false);
        } else {
            mallocDispatch!({ type: "SET_STUDENTS_IN_STUDENTS_GROUP", payload: {
                projectId: projectId as ProjectId,
                studentGroupId: props.studentGroup.id,
                studentIds: oldStudentIds
            } });
        }
    }

    function deleteStudentGroups() {
        setIsDeleting(true);

        window.electronAPI.deleteStudentGroup(projectId as ProjectId, props.studentGroup.id)
            .then((r: boolean) => {
                if (r) {
                    mallocDispatch!({ type: "DELETE_STUDENTS_GROUP", payload: {
                        projectId: projectId as ProjectId,
                        studentGroupId: props.studentGroup.id
                    } })
                }
                setIsDeleting(false);
            });
    }

    return (
        <div className={`settings-student-group${isDeleting ? "blocked " : ""}`}>
            <div className="student-group-header">
                <h3>Student group {props.studentGroup.id}</h3>
                <img src={deleteIcon} alt="Delete" onClick={deleteStudentGroups} className="icon clickable"/>
            </div>

            <button onClick={() => setIsAddingStudents(true)} className="button normal">{getTranslated("student_groups.edit_students")}</button>

            { isAddingStudents && <StudentGroupStudentsSelectorComp onAllocate={onAllocate} onClosed={() => setIsAddingStudents(false)}
                                                                    studentGroup={props.studentGroup} type="allocate"/> }
        </div>
    )

}

export default StudentGroupComp;