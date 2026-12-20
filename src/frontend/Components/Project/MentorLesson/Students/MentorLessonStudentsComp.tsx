import {MallocState, StateProject} from "../../../../Contexts/Malloc/States/MallocState";
import {useParams} from "react-router-dom";
import {useMallocState} from "../../../../Contexts/Malloc/States/Hooks";
import {AllocationUnit, MentorLesson, ProjectId, Student} from "../../../../../shared/types";
import {useAllocationUnits} from "../../../../Contexts/AllocationUnits/AllocationUnitsContext";
import LogicalStudentsGroupComp from "../../Students/LogicalStudentsGroupComp";
import {
    getFilteredStudentsPerAllocationUnit, getFilteredStudentsPerAllocationUnitSortNumber
} from "../../../../Helpers/allocationUnits";
import {useMemo} from "react";

interface Props {
    mentorLesson: MentorLesson;
}

const MentorLessonStudentsComp = (props: Props) => {

    const { projectId, grade } = useParams();
    const { allocationUnits } = useAllocationUnits();
    const mallocState: MallocState = useMallocState();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);

    const filteredStudentsPerAllocationUnit: Map<AllocationUnit, Student[]> = useMemo(() => {

        if (!stateProject) {
            return new Map();
        }

        return getFilteredStudentsPerAllocationUnit(stateProject, Array.from(allocationUnits.values()), props.mentorLesson.id, grade);

    }, [allocationUnits, grade, props.mentorLesson.id, stateProject]);

    return (
        <div className="mentor-lesson-students">
            {Array.from(filteredStudentsPerAllocationUnit.entries())
                .sort(getFilteredStudentsPerAllocationUnitSortNumber)
                .map(([allocationUnit, filteredStudents]) => {
                if (filteredStudents.length <= 0) {
                    return null;
                }

                return <LogicalStudentsGroupComp key={allocationUnit.id} allocationUnit={allocationUnit} isDraggable dndMetaTag="mentor-lesson-students"
                                                 filteredStudents={filteredStudents} displayingMentorLessonId={props.mentorLesson.id}/>
            })}
        </div>
    )

}

export default MentorLessonStudentsComp;