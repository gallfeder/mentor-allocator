import {ProjectAllocationContext} from "./AllocationUnitsContext";
import {ReactNode, useEffect, useState} from "react";
import {
    AllocationUnit,
    AllocationUnitId,
    Course,
    ProjectId,
    Student,
    StudentId,
    TeacherId
} from "../../../shared/types";
import {useMallocState} from "../Malloc/States/Hooks";
import {MallocState, StateProject} from "../Malloc/States/MallocState";
import {matchPath, useLocation} from "react-router-dom";
import getAllocationUnits from "../../../shared/getAllocationUnits";

interface Props {
    children: ReactNode;
}

const AllocationUnitsProvider = (props: Props) => {

    const location = useLocation();
    const match = matchPath({ path: "projects/:projectId/*" }, location.pathname);
    const projectId: ProjectId = match?.params.projectId as ProjectId;

    const mallocState: MallocState = useMallocState();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);

    const [allocationUnits, setAllocationUnits] = useState<Map<AllocationUnitId, AllocationUnit>>(new Map());

    useEffect(() => {

        const students: Student[] = Array.from(stateProject?.students.values() ?? []);
        const studentIds: Set<StudentId> = new Set<StudentId>(students.map((student: Student) => student.id));

        const studentTeachers: Map<StudentId, TeacherId[]> = new Map();
        for (const studentId of studentIds) {
            const courses: Course[] = Array.from(stateProject?.courses.values() ?? []).filter((course: Course) => course.students.includes(studentId));
            const teacherIds: TeacherId[] = Array.from(new Set<TeacherId>(courses.map((course: Course) => course.teacher)));
            studentTeachers.set(studentId, teacherIds);
        }

        const allocationUnits: AllocationUnit[] = getAllocationUnits(studentIds, Array.from(stateProject?.studentGroups.values() ?? []), studentTeachers);

        const allocationUnitsMap: Map<AllocationUnitId, AllocationUnit> = new Map();
        for (const allocationUnit of allocationUnits) {
            allocationUnitsMap.set(allocationUnit.id, allocationUnit);
        }

        // eslint-disable-next-line react-hooks/set-state-in-effect
        setAllocationUnits(allocationUnitsMap);

    }, [mallocState, stateProject?.courses, stateProject?.studentGroups, stateProject?.students]);

    return (
        <ProjectAllocationContext.Provider value={ { allocationUnits: allocationUnits } }>
            { props.children }
        </ProjectAllocationContext.Provider>
    )

}

export default AllocationUnitsProvider;