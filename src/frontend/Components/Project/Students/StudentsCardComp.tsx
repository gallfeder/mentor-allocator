import {ProjectId, Student} from "../../../../shared/types";
import {useDraggable} from "@dnd-kit/react";
import "./Students.css";
import {MallocState, StateProject} from "../../../Contexts/Malloc/States/MallocState";
import {useMallocState} from "../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import warningIcon from "../../../public/warning-icon.svg";
import {isInValidMentorLesson} from "../../../Helpers/studentsHelpers";

interface Props {
    student: Student;
    dragDisabled?: boolean;
}

const StudentsCardComp = (props: Props) => {

    const { projectId } = useParams();
    const mallocState: MallocState = useMallocState();

    const { ref: draggableRef } = useDraggable({
        id: props.student.id,
        type: "student-card",
        disabled: props.dragDisabled ?? false
    });

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    const isInValidMentorLessonCached: boolean = stateProject ? isInValidMentorLesson(stateProject, props.student) : false;

    return (
        <div ref={draggableRef} className={`student-card${isInValidMentorLessonCached ? " valid" : " invalid"}${props.dragDisabled ? "" : " draggable"}`}>
            <p>{props.student.surname}, {props.student.name}</p>
            { !isInValidMentorLessonCached && <img src={warningIcon} alt="!!!" width={20}/> }
        </div>
    )

}

export default StudentsCardComp;