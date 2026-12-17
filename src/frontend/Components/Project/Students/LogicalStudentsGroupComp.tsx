import {AllocationUnit, MentorLesson, MentorLessonId, ProjectId, Student, StudentId} from "../../../../shared/types";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";
import StudentsCardComp from "./StudentsCardComp";
import {useDraggable} from "@dnd-kit/react";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import removeIcon from "../../../public/remove-icon.svg";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import warningIcon from "../../../public/warning-icon.svg";
import {ReactNode} from "react";
import {useMallocDispatch, useMallocState} from "../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";
import getSharedMentorLesson from "../../../../shared/getSharedMentorLesson";
import {MallocState, StateProject} from "../../../Contexts/Malloc/States/MallocState";
import "./LogicalStudentGroups.css";

interface Props {
    allocationUnit: AllocationUnit;
    filteredStudents: Student[];
    dndMetaTag: string;
    onRemovedLogicalStudentsGroupCallback?: (allocationUnit: AllocationUnit, students: Student[]) => void;
    displayingMentorLessonId?: MentorLessonId;
    isDraggable?: boolean;
}

const LogicalStudentsGroupComp = (props: Props) => {

    const { projectId } = useParams();
    const mallocState: MallocState = useMallocState();
    const mallocDispatch = useMallocDispatch();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);

    const getTranslated: GetTranslatedSignature = useTranslation();

    const studentIds: StudentId[] = props.filteredStudents.map((student: Student) => student.id);

    let sharedMentorLesson: MentorLesson | undefined = undefined;
    if (stateProject) {
        const allocationUnitStudents: Student[] = props.allocationUnit.studentIDs
            .filter((studentId: StudentId) => stateProject?.students.has(studentId))
            .map((studentId: StudentId) => stateProject.students.get(studentId)!);
        const sharedMentorLessonId: MentorLessonId | undefined = getSharedMentorLesson(allocationUnitStudents);
        sharedMentorLesson = sharedMentorLessonId === undefined ? undefined : stateProject?.mentorLessons.get(sharedMentorLessonId)
    }

    function allocationUnitStudentsOverlapWithFiltered() {
        const counts = new Map();
        for (const item of studentIds) {
            counts.set(item, (counts.get(item) ?? 0) + 1);
        }
        for (const item of props.allocationUnit.studentIDs) {
            const current: number = counts.get(item);
            if (!current) {
                return false;
            }
            counts.set(item, current - 1);
        }
        return true;
    }

    const { ref: draggableRef } = useDraggable({
        id: `${props.allocationUnit.id}+${props.displayingMentorLessonId ?? 0}+${props.dndMetaTag}`,
        type: "student-card",
        data: {
            studentIds: studentIds,
            // when allocation unit students do not overlap with filtered ones, the allocation unit must be split. Therefore, you can only allocate to the shared mentor lesson
            compatibleTeacherIds: sharedMentorLesson && !allocationUnitStudentsOverlapWithFiltered() ? [sharedMentorLesson.teacherId] : props.allocationUnit.compatibleTeacherIDs,
            fromMentorLessonId: props.displayingMentorLessonId!
        },
        disabled: props.filteredStudents.length <= 0 || !props.isDraggable
    });

    function removeLogicalStudentGroup() {

        const previousMentorLessonIds: Map<MentorLessonId, StudentId[]> = new Map();
        for (const student of props.filteredStudents) {
            const existingStudentIds: StudentId[] = previousMentorLessonIds.get(student.mentorLessonId) ?? [];
            previousMentorLessonIds.set(student.mentorLessonId, [...existingStudentIds, student.id]);
        }

        const studentIds: StudentId[] = props.filteredStudents.map((student: Student): StudentId => student.id);

        mallocDispatch!({ type: "ALLOC_STUDENTS", payload: {
                projectId: projectId as ProjectId,
                mentorLessonId: -1,
                studentIds: studentIds
            } });

        for (const [previousMentorLessonId, studentIds] of previousMentorLessonIds) {
            window.electronAPI.allocateStudents(projectId as ProjectId, -1, studentIds)
                .then((r: boolean) => {
                    if (r) {
                        if (props.onRemovedLogicalStudentsGroupCallback) {
                            props.onRemovedLogicalStudentsGroupCallback(props.allocationUnit, props.filteredStudents);
                        }
                    } else {
                        mallocDispatch!({ type: "ALLOC_STUDENTS", payload: {
                                projectId: projectId as ProjectId,
                                mentorLessonId: previousMentorLessonId,
                                studentIds: studentIds
                            } })
                    }
                })
        }

    }

    function getActionItems(): ReactNode | undefined {
        const isInInvalidDaltonLesson: boolean = props.filteredStudents.some((student: Student) =>
            student.mentorLessonId !== props.displayingMentorLessonId);

        return (
            <>
                { isInInvalidDaltonLesson && <img src={warningIcon} alt="!!!" width={18}/> }
                { props.displayingMentorLessonId !== -1 && <img onClick={removeLogicalStudentGroup} src={removeIcon} alt="-"
                                                                className="remove-student icon clickable" width={18}/> }

            </>
        )
    }

    return (
        <div ref={draggableRef} className={`logical-students-group${props.isDraggable ? " draggable" : ""}`}>
            { props.filteredStudents.length > 1 && (
                <div className="logical-students-group-header">
                    <p>{getTranslated("student_groups.logical_group")}</p>
                    <div className="logical-students-group-actions">
                        {getActionItems()}
                    </div>
                </div>
            ) }

            <div className="students-container">
                {props.filteredStudents.map((student: Student) => {
                    return <StudentsCardComp key={student.id} student={student} actionIcons={props.filteredStudents.length > 1 ? undefined : getActionItems()}/>
                })}
            </div>
        </div>
    )

}

export default LogicalStudentsGroupComp;