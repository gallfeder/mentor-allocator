import {useEffect, useMemo} from "react";
import {useMallocDispatch, useMallocState} from "../../Contexts/Malloc/States/Hooks";
import {MallocState, StateProject} from "../../Contexts/Malloc/States/MallocState";
import {ProjectOverview} from "../../../shared/types";
import ProjectCardComp from "./ProjectCardComp";
import "./Home.css";
import CreateProjectComp from "./CreateProjectComp";
import {GetTranslatedSignature} from "../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../Contexts/Language/Hooks";

const ProjectsViewComp = () => {

    const mallocState: MallocState = useMallocState();
    const mallocDispatch = useMallocDispatch();
    const getTranslated: GetTranslatedSignature = useTranslation();

    useEffect(() => {
        window.electronAPI.getProjects()
            .then((projects: ProjectOverview[]) => {
                if (mallocDispatch) {
                    mallocDispatch({
                        type: "INIT_PROJECTS", payload: projects.map((project: ProjectOverview) => {
                            return { projectOverview: project }
                        })
                    })
                }
            })
            .catch(console.error);
    }, [mallocDispatch]);

    const activeProjects: StateProject[] = useMemo(() => {
        return Array.from(mallocState.projects.values())
            .filter((stateProject: StateProject) => !stateProject.isArchived)
            .sort((a: StateProject, b: StateProject) => b.lastEdit.valueOf() - a.lastEdit.valueOf());
    }, [mallocState.projects])

    const archivedProjects: StateProject[] = useMemo(() => {
        return Array.from(mallocState.projects.values())
            .filter((stateProject: StateProject) => stateProject.isArchived)
            .sort((a: StateProject, b: StateProject) => b.lastEdit.valueOf() - a.lastEdit.valueOf());
    }, [mallocState.projects])

    return (
        <div className="project-view">
            <div className="activated-projects panel">
                <h2>{getTranslated("headers.projects")}</h2>
                <div className="projects">
                    {activeProjects.map((project: StateProject) => {
                            return <ProjectCardComp key={project.id} projectId={project.id}/>
                        }) }
                </div>
                <CreateProjectComp/>
            </div>

            { archivedProjects.length > 0 && (
                <div className="archived-projects">
                    <h2>{getTranslated("headers.archived_projects")} ⦁ {archivedProjects.length}</h2>
                    <div className="projects">
                        {archivedProjects.map((project: StateProject) => {
                                return <ProjectCardComp key={project.id} projectId={project.id}/>
                            }) }
                    </div>
                </div>
            ) }
        </div>
    )

}

export default ProjectsViewComp;