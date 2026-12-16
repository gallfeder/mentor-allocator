import {MallocState, StateProject} from "../../../../Contexts/Malloc/States/MallocState";
import {useParams} from "react-router-dom";
import {useMallocState} from "../../../../Contexts/Malloc/States/Hooks";
import {AllocationUnit, MentorLesson, ProjectId, Student} from "../../../../../shared/types";
import {useAllocationUnits} from "../../../../Contexts/AllocationUnits/AllocationUnitsContext";
import LogicalStudentsGroupComp from "../../Students/LogicalStudentsGroupComp";
import {getFilteredStudentsFromAllocationUnit} from "../../../../Helpers/allocationUnits";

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
            {Array.from(allocationUnits.values()).map((allocationUnit: AllocationUnit) => {
                const filteredStudents: Student[] = getFilteredStudentsFromAllocationUnit(stateProject, allocationUnit, props.mentorLesson.id, grade);
                if (filteredStudents.length <= 0) {
                    return null;
                }

                return <LogicalStudentsGroupComp key={allocationUnit.id} allocationUnit={allocationUnit}
                                                 filteredStudents={filteredStudents} displayingMentorLessonId={props.mentorLesson.id}/>
            })}
        </div>
    )

}

export default MentorLessonStudentsComp;