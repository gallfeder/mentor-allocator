import {MallocState, StateProject} from "../../../../Contexts/Malloc/States/MallocState";
import {useParams} from "react-router-dom";
import {useMallocState} from "../../../../Contexts/Malloc/States/Hooks";
import {AllocationUnit, AllocationUnitId, MentorLesson, ProjectId, Student} from "../../../../../shared/types";
import {useAllocationUnits} from "../../../../Contexts/AllocationUnits/AllocationUnitsContext";
import LogicalStudentsGroupComp from "../../Students/LogicalStudentsGroupComp";
import {getFilteredStudentsFromAllocationUnit} from "../../../../Helpers/allocationUnits";
import {useMemo} from "react";

interface Props {
    mentorLesson: MentorLesson;
}

const MentorLessonStudentsComp = (props: Props) => {

    const { projectId, grade } = useParams();

    const { allocationUnits } = useAllocationUnits();
    const mallocState: MallocState = useMallocState();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);

    const filteredStudentsPerAllocationUnit: Map<AllocationUnitId, Student[]> = useMemo(() => {

        if (!stateProject) {
            return new Map();
        }

        const entries: [AllocationUnitId, Student[]][] = Array.from(allocationUnits.values()).map((allocationUnit: AllocationUnit): [AllocationUnitId, Student[]] => {
            const unitStudents: Student[] = getFilteredStudentsFromAllocationUnit(stateProject, allocationUnit, props.mentorLesson.id, grade);
            return [allocationUnit.id, unitStudents];
        });

        return new Map<AllocationUnitId, Student[]>(entries);

    }, [allocationUnits, grade, props.mentorLesson.id, stateProject]);

    return (
        <div className="mentor-lesson-students">
            {Array.from(allocationUnits.values()).map((allocationUnit: AllocationUnit) => {
                const filteredStudents: Student[] | undefined = filteredStudentsPerAllocationUnit.get(allocationUnit.id);
                if (!filteredStudents || filteredStudents.length <= 0) {
                    return null;
                }

                return <LogicalStudentsGroupComp key={allocationUnit.id} allocationUnit={allocationUnit} isDraggable dndMetaTag="mentor-lesson-students"
                                                 filteredStudents={filteredStudents} displayingMentorLessonId={props.mentorLesson.id}/>
            })}
        </div>
    )

}

export default MentorLessonStudentsComp;