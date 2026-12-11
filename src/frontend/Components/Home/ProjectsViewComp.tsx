import { useEffect } from "react";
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
    }, [mallocDispatch])

    return (
        <div className="project-view panel">
            <h2>{getTranslated("headers.projects")}</h2>
            <div className="projects">
                { Array.from(mallocState.projects.values()).map((project: StateProject) => {
                    return <ProjectCardComp key={project.id} projectId={project.id}/>
                }) }
            </div>
            <CreateProjectComp/>
        </div>
    )

}

export default ProjectsViewComp;