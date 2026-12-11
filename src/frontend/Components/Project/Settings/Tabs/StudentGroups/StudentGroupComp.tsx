import {ProjectId, Student, StudentGroup, StudentId} from "../../../../../../shared/types";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import deleteIcon from "../../../../../public/trashcan.svg";
import {useMallocDispatch, useMallocState} from "../../../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";
import {useState} from "react";
import StudentsSelectorComp from "../../../../Generic/Students/Selector/StudentsSelectorComp";
import {GetTranslatedSignature} from "../../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../../Contexts/Language/Hooks";
import {StateProject} from "../../../../../Contexts/Malloc/States/MallocState";
import StudentGroupStudentComp from "./StudentGroupStudentComp";
import "./StudentGroups.css";

interface Props {
    studentGroup: StudentGroup;
}

const StudentGroupComp = (props: Props) => {

    const { projectId } = useParams();
    const getTranslated: GetTranslatedSignature = useTranslation();

    const mallocState = useMallocState();
    const mallocDispatch = useMallocDispatch();

    const [isAddingStudents, setIsAddingStudents] = useState<boolean>(false);
    const [isDeleting, setIsDeleting] = useState<boolean>(false);

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    if (!stateProject) {
        return null;
    }

    function onAllocate(studentIds: StudentId[]) {
        const addStudentIds: StudentId[] = studentIds.filter((studentId: StudentId) => !props.studentGroup.studentIDs.includes(studentId));
        const removeStudentIds: StudentId[] = props.studentGroup.studentIDs.filter((studentId: StudentId) => !studentIds.includes(studentId));

        const oldStudentIds: StudentId[] = props.studentGroup.studentIDs;

        mallocDispatch!({ type: "SET_STUDENTS_IN_STUDENTS_GROUP", payload: {
            projectId: projectId as ProjectId,
            studentGroupId: props.studentGroup.id,
            studentIds: studentIds
        } });

        window.electronAPI.editStudentGroup(projectId as ProjectId,
            props.studentGroup.id, addStudentIds, removeStudentIds, true)
            .then((studentGroup: StudentGroup | undefined) => {
                if (studentGroup) {
                    setIsAddingStudents(false);
                } else {
                    mallocDispatch!({ type: "SET_STUDENTS_IN_STUDENTS_GROUP", payload: {
                        projectId: projectId as ProjectId,
                        studentGroupId: props.studentGroup.id,
                        studentIds: oldStudentIds
                    } });
                }
            })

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

    function deleteStudentFromStudentGroup(toRemoveStudentId: StudentId) {
        mallocDispatch!({ type: "SET_STUDENTS_IN_STUDENTS_GROUP", payload: {
            projectId: projectId as ProjectId,
            studentGroupId: props.studentGroup.id,
            studentIds:  props.studentGroup.studentIDs.filter((studentId: StudentId) => studentId !== toRemoveStudentId)
        } });

        window.electronAPI.editStudentGroup(projectId as ProjectId, props.studentGroup.id, [], [toRemoveStudentId], true)
            .then((studentGroup: StudentGroup | undefined) => {
                if (!studentGroup) {
                    mallocDispatch!({ type: "SET_STUDENTS_IN_STUDENTS_GROUP", payload: {
                        projectId: projectId as ProjectId,
                        studentGroupId: props.studentGroup.id,
                        studentIds: [...props.studentGroup.studentIDs, toRemoveStudentId]
                    } });
                }
            })
    }

    return (
        <div className={`settings-student-group${isDeleting ? "blocked " : ""}`}>
            <div className="student-group-header">
                <h3>Student group {props.studentGroup.id}</h3>
                <img src={deleteIcon} alt="Delete" onClick={deleteStudentGroups} className="icon clickable"/>
            </div>

            <div className="student-group-students">
                {props.studentGroup.studentIDs.map((studentId: StudentId) => stateProject.students.get(studentId))
                    .sort((a: Student | undefined, b: Student | undefined) => (a?.surname ?? "").localeCompare(b?.surname ?? ""))
                    .map((student: Student | undefined) => {
                        if (!student) {
                            return null;
                        }
                        return <StudentGroupStudentComp key={student.id} deleteStudent={deleteStudentFromStudentGroup} student={student}/>
                })}
            </div>

            <button onClick={() => setIsAddingStudents(true)} className="button normal">{getTranslated("student_groups.edit_students")}</button>

            { isAddingStudents && <StudentsSelectorComp onAllocate={onAllocate} onClosed={() => setIsAddingStudents(false)}
                                                        selectedStudentIds={props.studentGroup.studentIDs}
                                                        allocateText={getTranslated("student_groups.edit_students")} headerText={getTranslated("student_groups.edit_students")}/> }
        </div>
    )

}

export default StudentGroupComp;