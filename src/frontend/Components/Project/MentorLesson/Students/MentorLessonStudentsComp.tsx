import {MallocState, StateProject} from "../../../../Contexts/Malloc/States/MallocState";
import {useParams} from "react-router-dom";
import {useMallocState} from "../../../../Contexts/Malloc/States/Hooks";
import {AllocationUnit, MentorLesson, ProjectId} from "../../../../../shared/types";
import {useAllocationUnits} from "../../../../Contexts/AllocationUnits/AllocationUnitsContext";
import LogicalStudentsGroupComp from "../../Students/LogicalStudentsGroupComp";

interface Props {
    mentorLesson: MentorLesson;
}

const MentorLessonStudentsComp = (props: Props) => {

    const { projectId, grade } = useParams();

    const { allocationUnits } = useAllocationUnits();
    const mallocState: MallocState = useMallocState();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    if (!stateProject) {
        return null;
    }

    return (
        <div className="mentor-lesson-students">
            {allocationUnits.map((allocationUnit: AllocationUnit) => {
                return <LogicalStudentsGroupComp key={allocationUnit.id} allocationUnit={allocationUnit}
                                                 filterMentorLessonId={props.mentorLesson.id} gradeFilter={grade}/>
            })}
        </div>
    )

}

export default MentorLessonStudentsComp;