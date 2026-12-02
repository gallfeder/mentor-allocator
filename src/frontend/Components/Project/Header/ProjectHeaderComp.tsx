import ThemeSwitcherComp from "../../Theme/ThemeSwitcherComp";
import {useNavigate, useParams} from "react-router-dom";
import {MallocState, StateProject} from "../../../Models/States/MallocState";
import {useMallocDispatch, useMallocState} from "../../../Models/States/Hooks";
import {ProjectId} from "../../../../shared/types";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import arrowBackIcon from "../../../public/arrow-back.svg"
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import exportIcon from "../../../public/export-icon.svg"
import {useEffect, useRef, useState} from "react";
import ExportProjectModal from "../ModalActions/Export/ExportProjectModal";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";

const ProjectHeaderComp = () => {

    const navigate = useNavigate();
    const getTranslated: GetTranslatedSignature = useTranslation();

    const mallocState: MallocState = useMallocState();
    const mallocDispatch = useMallocDispatch();
    const { projectId } = useParams();

    const [isEditingName, setIsEditingName] = useState<boolean>(false);
    const projectNameRef = useRef<HTMLInputElement | null>(null);

    const [isExportingProject, setIsExportingProject] = useState<boolean>(false);

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);

    function backToHomepage() {
        navigate("/");
    }

    function editProjectName(): void {
        setIsEditingName(true);
    }

    async function onInputLostFocus() {
        if (!projectNameRef.current || !stateProject) {
            return;
        }

        const newProjectName: string = projectNameRef.current.value;
        if (newProjectName.trim().length <= 0) {
            return;
        }

        const oldName: string = stateProject.name;

        mallocDispatch!({ type: "RENAME_PROJECT", payload: { projectId: projectId as ProjectId, name: newProjectName } });
        const success: boolean = await window.electronAPI.editProjectName(projectId as ProjectId, newProjectName);
        if (!success) {
            mallocDispatch!({ type: "RENAME_PROJECT", payload: { projectId: projectId as ProjectId, name: oldName } });
        }

        setIsEditingName(false);
    }

    useEffect(() => {
        if (isEditingName) {
            projectNameRef.current?.focus();
        }
    }, [isEditingName])

    return (
        <nav className="header panel">
            <div className="header-left">
                <img onClick={backToHomepage} className="header-back-button icon clickable" height="32px" src={arrowBackIcon} alt=""/>
                { isEditingName ? (
                    <input ref={projectNameRef} type="text" onBlur={onInputLostFocus} defaultValue={stateProject?.name}/>
                ) : (
                    <h2 onClick={editProjectName}>{stateProject?.name ?? getTranslated("projects.loading")}</h2>
                )}
                <img onClick={() => setIsExportingProject(true)} className="icon clickable" height="32px" src={exportIcon} alt=""/>
            </div>
            <ThemeSwitcherComp/>

            { isExportingProject && stateProject && <ExportProjectModal project={stateProject} onClosed={() => setIsExportingProject(false)}/> }
        </nav>
    )

}

export default ProjectHeaderComp;