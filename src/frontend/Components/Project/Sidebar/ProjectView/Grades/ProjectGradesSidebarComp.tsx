import {useMallocState} from "../../../../../Contexts/Malloc/States/Hooks";
import {MallocState, StateProject} from "../../../../../Contexts/Malloc/States/MallocState";
import {useParams} from "react-router-dom";
import {Course, ProjectId} from "../../../../../../shared/types";
import GradeComp from "./GradeComp";

const ProjectGradesSidebarComp = () => {

    const { projectId } = useParams();
    const mallocState: MallocState = useMallocState();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    if (!stateProject) {
        return null;
    }

    const grades: string[] = Array.from(new Set<string>(Array.from(stateProject.courses.values()).map((course: Course) => course.grade)));

    return (
        <div className="project-view-grades">
            {grades.sort((a: string, b: string) => a.localeCompare(b)).map((grade: string) => {
                return <GradeComp key={grade} grade={grade}/>
            })}
        </div>
    )

}

export default ProjectGradesSidebarComp;