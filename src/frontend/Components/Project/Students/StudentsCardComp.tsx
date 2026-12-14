import {MentorLessonId, ProjectId, Student} from "../../../../shared/types";
import {useDraggable} from "@dnd-kit/react";
import "./Students.css";
import {MallocState, StateProject} from "../../../Contexts/Malloc/States/MallocState";
import {useMallocDispatch, useMallocState} from "../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import warningIcon from "../../../public/warning-icon.svg";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import removeIcon from "../../../public/remove-icon.svg";
import {isInValidMentorLesson} from "../../../Helpers/studentsHelpers";

interface Props {
    student: Student;
    dragDisabled?: boolean;
}

const StudentsCardComp = (props: Props) => {

    const { projectId } = useParams();
    const mallocState: MallocState = useMallocState();
    const mallocDispatch = useMallocDispatch();

    const { ref: draggableRef } = useDraggable({
        id: props.student.id,
        type: "student-card",
        disabled: props.dragDisabled ?? false
    });

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    const isInValidMentorLessonCached: boolean = stateProject ? isInValidMentorLesson(stateProject, props.student) : false;

    function removeStudentClicked() {

        const previousMentorLessonId: MentorLessonId = props.student.mentorLessonId;

        mallocDispatch!({ type: "ALLOC_STUDENTS", payload: {
            projectId: projectId as ProjectId,
            mentorLessonId: -1,
            studentIds: [props.student.id]
        } });

        window.electronAPI.allocateStudents(projectId as ProjectId, -1, props.student.id)
            .then((r: boolean) => {
                if (!r) {
                    mallocDispatch!({ type: "ALLOC_STUDENTS", payload: {
                        projectId: projectId as ProjectId,
                        mentorLessonId: previousMentorLessonId,
                        studentIds: [props.student.id]
                    } })
                }
            })

    }

    return (
        <div ref={draggableRef} className={`student-card${isInValidMentorLessonCached ? " valid" : " invalid"}${props.dragDisabled ? "" : " draggable"}`}>
            <p>{props.student.surname}, {props.student.name}</p>
            <div className="action-icons">
                { !isInValidMentorLessonCached && <img src={warningIcon} alt="!!!" width={18}/> }
                { props.student.mentorLessonId !== -1 && <img onClick={removeStudentClicked} src={removeIcon} alt="-"
                                                              className="remove-student icon clickable" width={18}/> }
            </div>
        </div>
    )

}

export default StudentsCardComp;