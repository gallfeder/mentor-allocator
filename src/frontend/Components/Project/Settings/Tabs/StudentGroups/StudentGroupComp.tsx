import {
    AllocationUnit, MentorLesson,
    ProjectId,
    Student,
    StudentGroup,
    StudentGroupReturnType,
    StudentId, TeacherId
} from "../../../../../../shared/types";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import deleteIcon from "../../../../../public/trashcan.svg";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import warningIcon from "../../../../../public/warning-icon.svg";
import {useMallocDispatch, useMallocState} from "../../../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";
import {useState} from "react";
import StudentsSelectorComp from "../../../../Generic/Students/Selector/StudentsSelectorComp";
import {GetTranslatedSignature} from "../../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../../Contexts/Language/Hooks";
import {StateProject} from "../../../../../Contexts/Malloc/States/MallocState";
import StudentGroupStudentComp from "./StudentGroupStudentComp";
import "./StudentGroups.css";
import {useAllocationUnits} from "../../../../../Contexts/AllocationUnits/AllocationUnitsContext";

interface Props {
    studentGroup: StudentGroup;
}

const StudentGroupComp = (props: Props) => {

    const { projectId } = useParams();
    const { allocationUnits } = useAllocationUnits();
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

        mallocDispatch!({ type: "EDIT_STUDENTS_GROUP", payload: {
            projectId: projectId as ProjectId,
            studentGroupId: props.studentGroup.id,
            addStudentIds: addStudentIds,
            removeStudentIds: removeStudentIds,
        } });

        window.electronAPI.editStudentGroup(projectId as ProjectId, props.studentGroup.id, addStudentIds, removeStudentIds, true)
            .then((studentGroupEditResult: StudentGroupReturnType | undefined) => {
                if (studentGroupEditResult) {
                    mallocDispatch!({ type: "UPDATE_STUDENTS_GROUP_BASED_ON_RETURN_TYPE", payload: {
                        projectId: projectId as ProjectId,
                        studentGroupId: props.studentGroup.id,
                        studentGroupReturnType: studentGroupEditResult
                    } })

                    setIsAddingStudents(false);
                } else {
                    // rollback to previous state
                    mallocDispatch!({ type: "EDIT_STUDENTS_GROUP", payload: {
                        projectId: projectId as ProjectId,
                        studentGroupId: props.studentGroup.id,
                        addStudentIds: removeStudentIds,
                        removeStudentIds: addStudentIds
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
        mallocDispatch!({ type: "EDIT_STUDENTS_GROUP", payload: {
            projectId: projectId as ProjectId,
            studentGroupId: props.studentGroup.id,
            addStudentIds: [],
            removeStudentIds: [toRemoveStudentId]
        } });

        window.electronAPI.editStudentGroup(projectId as ProjectId, props.studentGroup.id, [], [toRemoveStudentId], true)
            .then((studentGroupEditResult: StudentGroupReturnType | undefined) => {
                if (studentGroupEditResult) {
                    mallocDispatch!({ type: "UPDATE_STUDENTS_GROUP_BASED_ON_RETURN_TYPE", payload: {
                        projectId: projectId as ProjectId,
                        studentGroupId: props.studentGroup.id,
                        studentGroupReturnType: studentGroupEditResult
                    } })
                } else {
                    mallocDispatch!({ type: "EDIT_STUDENTS_GROUP", payload: {
                        projectId: projectId as ProjectId,
                        studentGroupId: props.studentGroup.id,
                        addStudentIds: [toRemoveStudentId],
                        removeStudentIds: []
                    } });
                }
            })
    }

    function isValidStudentGroup(): boolean {

        if (!stateProject) {
            return false;
        }

        const studentGrades: Set<string> = new Set();

        let matchingAllocationUnit: AllocationUnit | undefined = undefined;
        for (const allocationUnit of Array.from(allocationUnits.values())) {

            studentGrades.clear();

            let isMatchingAllocationUnit = true;
            for (const studentId of props.studentGroup.studentIDs) {
                if (!allocationUnit.studentIDs.includes(studentId)) {
                    isMatchingAllocationUnit = false;
                    break;
                }

                const student: Student | undefined = stateProject.students.get(studentId);
                if (!student) {
                    return false;
                }
                studentGrades.add(student.grade);
            }

            if (isMatchingAllocationUnit) {
                matchingAllocationUnit = allocationUnit;
                break;
            }
        }

        if (!matchingAllocationUnit) {
            return false;
        }

        if (studentGrades.size > 1) {
            return false;
        }

        return matchingAllocationUnit.compatibleTeacherIDs.every((teacherId: TeacherId) => {
            return Array.from(stateProject.mentorLessons.values()).some((mentorLesson: MentorLesson) =>
                studentGrades.has(mentorLesson.grade) && mentorLesson.teacherId === teacherId);
        })

    }

    const isValidStudentGroupCached: boolean = isValidStudentGroup();

    return (
        <div className={`settings-student-group${isDeleting ? " blocked " : ""}${isValidStudentGroupCached ? " valid" : " invalid"}`}>
            <div className="student-group-header">
                <h3>Student group {props.studentGroup.id}</h3>
                <div className="student-group-header-actions">
                    <img src={deleteIcon} alt="Delete" onClick={deleteStudentGroups} className="icon clickable"/>
                    { !isValidStudentGroupCached && <img src={warningIcon} alt="!!!"/> }
                </div>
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
                                                        selectedStudentIds={props.studentGroup.studentIDs} displayAsNormalStudents
                                                        allocateText={getTranslated("student_groups.edit_students")} headerText={getTranslated("student_groups.edit_students")}/> }
        </div>
    )

}

export default StudentGroupComp;