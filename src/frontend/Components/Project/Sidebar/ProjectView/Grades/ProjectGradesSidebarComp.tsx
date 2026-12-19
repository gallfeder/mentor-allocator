import {useMallocState} from "../../../../../Contexts/Malloc/States/Hooks";
import {MallocState, StateProject} from "../../../../../Contexts/Malloc/States/MallocState";
import {useParams} from "react-router-dom";
import {ProjectId, Student} from "../../../../../../shared/types";
import GradeComp from "./GradeComp";
import {useMemo} from "react";

const ProjectGradesSidebarComp = () => {

    const { projectId } = useParams();
    const mallocState: MallocState = useMallocState();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);

    const grades: string[] = useMemo(() => {
        if (!stateProject) {
            return [];
        }

        return Array.from(new Set<string>(Array.from(stateProject.students.values()).map((course: Student) => course.grade)));
    }, [stateProject]);

    return (
        <div className="project-view-grades">
            {grades.sort((a: string, b: string) => a.localeCompare(b)).map((grade: string) => {
                return <GradeComp key={grade} grade={grade}/>
            })}
        </div>
    )

}

export default ProjectGradesSidebarComp;