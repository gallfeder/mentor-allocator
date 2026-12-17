import {ProjectId, Student} from "../../../../shared/types";
import "./Students.css";
import {MallocState, StateProject} from "../../../Contexts/Malloc/States/MallocState";
import {useMallocState} from "../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";
import {isInValidMentorLesson} from "../../../Helpers/studentsHelpers";
import {ReactNode} from "react";

interface Props {
    student: Student;
    actionIcons?: ReactNode;
}

const StudentsCardComp = (props: Props) => {

    const { projectId } = useParams();
    const mallocState: MallocState = useMallocState();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    const isInValidMentorLessonCached: boolean = stateProject ? isInValidMentorLesson(stateProject, props.student) : false;

    return (
        <div className={`student-card${isInValidMentorLessonCached ? " valid" : " invalid"}`}>
            <p>{props.student.surname}, {props.student.name}</p>
            <div className="action-icons">
                { props.actionIcons }
            </div>
        </div>
    )

}

export default StudentsCardComp;