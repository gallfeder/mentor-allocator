import {MentorLesson, ProjectId, TeacherId} from "../../../../shared/types";
import MentorLessonStudentsComp from "./Students/MentorLessonStudentsComp";
import MentorLessonHeaderComp from "./MentorLessonHeaderComp";
import {useDragOperation, useDroppable} from "@dnd-kit/react";
import {CollisionPriority} from "@dnd-kit/abstract";
import "./MentorLessons.css";
import {MallocState, StateProject} from "../../../Contexts/Malloc/States/MallocState";
import {useMallocState} from "../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";

interface Props {
    mentorLesson: MentorLesson;
}

const MentorLessonComp = (props: Props) => {

    const { projectId } = useParams();
    const mallocState: MallocState = useMallocState();
    const operation = useDragOperation();

    const { ref: droppableRef, isDropTarget } = useDroppable({
        id: props.mentorLesson.id,
        type: "mentor-lesson",
        disabled: false,
        collisionPriority: CollisionPriority.High
    });

    function isValidDropTarget(): boolean {
        if (operation.source?.type === "student-card") {
            const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
            if (!stateProject) {
                return false;
            }

            const compatibleTeacherIds: TeacherId[] = operation.source.data.compatibleTeacherIds;
            return compatibleTeacherIds.includes(props.mentorLesson.teacherId);
        }

        return false;
    }


    function getDropCssClasses(): string {
        if (operation.source === null || operation.source === undefined) {
            return "";
        }

        if (isValidDropTarget()) {
            return `valid-drop-target${isDropTarget ? "-active" : ""}`;
        }
        return "invalid-drop-target";
    }

    return (
        <div ref={droppableRef} className={`mentor-lesson panel ${getDropCssClasses()}`}>
            <MentorLessonHeaderComp mentorLesson={props.mentorLesson}/>
            <MentorLessonStudentsComp mentorLesson={props.mentorLesson}/>
        </div>
    )

}

export default MentorLessonComp;