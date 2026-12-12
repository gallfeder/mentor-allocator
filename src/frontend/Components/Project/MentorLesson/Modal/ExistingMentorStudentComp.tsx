import {ProjectId, Student, StudentId} from "../../../../../shared/types";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import trashcanIcon from "../../../../public/trashcan.svg";
import {MallocState, StateProject} from "../../../../Contexts/Malloc/States/MallocState";
import {isInValidMentorLesson} from "../../../../Helpers/studentsHelpers";
import {useParams} from "react-router-dom";
import {useMallocState} from "../../../../Contexts/Malloc/States/Hooks";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import warningIcon from "../../../../public/warning-icon.svg";

interface Props {
    student: Student;
    onStudentRemove: (studentId: StudentId) => void;
}

const ExistingMentorStudentComp = (props: Props) => {

    const { projectId } = useParams();
    const mallocState: MallocState = useMallocState();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    const isInValidMentorLessonCached: boolean = stateProject ? isInValidMentorLesson(stateProject, props.student) : false;

    return (
        <div className={`student-card${isInValidMentorLessonCached ? " valid" : " invalid"}`}>
            <p>{props.student.surname}, {props.student.name}</p>
            <div className="actions">
                { !isInValidMentorLessonCached && <img src={warningIcon} alt="!!!" width={20}/> }
                <img onClick={() => props.onStudentRemove(props.student.id)} src={trashcanIcon} alt="Delete" className="icon clickable"/>
            </div>
        </div>
    )

}

export default ExistingMentorStudentComp;