import Modal from "../../../Generic/Modal/Modal";
import {Dispatch, Ref, SetStateAction, useRef, useState} from "react";
import {ImportType} from "../../../../../shared/import";
import "./CreateProjectModal.css"
import CreateProjectFromSchildComp from "./CreateProjectFromSchildComp";
import {ProjectId} from "../../../../../shared/types";
import {useNavigate} from "react-router-dom";
import CreateProjectFromUntisComp from "./CreateProjectFromUntisComp";
import CreateCustomProjectComp from "./CreateCustomProjectComp";
import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";
import "../ProjectModalActions.css";
import CreateProjectFromProjectFileComp from "./CreateProjectFromProjectFileComp";

interface Props {
    onClosed: () => void;
}

export interface ImportProjectHandle {
    createProject: () => Promise<void> | void;
}

export interface CreateProjectCompProps {
    projectName: string;
    setProjectName: Dispatch<SetStateAction<string>>;
    setCanCreateProject: Dispatch<SetStateAction<boolean>>;
    ref: Ref<ImportProjectHandle>;
    onCreated: (projectId: ProjectId | undefined) => void;
}

const CreateProjectModalComp = (props: Props) => {

    const getTranslated: GetTranslatedSignature = useTranslation();
    const navigate = useNavigate();

    const [importType, setImportType] = useState<ImportType | undefined>(undefined);
    const [canCreateProject, setCanCreateProject] = useState<boolean>(false);
    const activeImportRef = useRef<ImportProjectHandle | null>(null);

    const [projectName, setProjectName] = useState<string>("");
    
    function onProjectCreated(projectId: ProjectId | undefined) {
        if (!projectId) {
            props.onClosed();
            return;
        }

        navigate(`projects/${projectId}`);
    }

    function createProject() {
        activeImportRef.current?.createProject();
    }

    function onCancelPressed() {
        if (importType !== undefined) {
            setImportType(undefined);
            return;
        }

        props.onClosed();
    }

    return (
        <Modal onClosed={props.onClosed} modalSize="modal-medium"
               header={
                    <>
                        <h2>{getTranslated("projects.import.header")}</h2>
                    </>
               }
               footer={
                   ( importType && (
                        <div className="create-project-modal-footer">
                            <button disabled={!canCreateProject} onClick={createProject} className="create-project button primary">{getTranslated("projects.create")}</button>
                            <button onClick={onCancelPressed} className="button normal">{getTranslated("actions.cancel")}</button>
                        </div>
                   ) )
               }>
            <>
                {   importType === "Custom" ? (
                    <CreateCustomProjectComp setCanCreateProject={setCanCreateProject} projectName={projectName} setProjectName={setProjectName} onCreated={onProjectCreated} ref={activeImportRef}/>
                ) : importType === "ProjectFile" ? (
                    <CreateProjectFromProjectFileComp setCanCreateProject={setCanCreateProject} projectName={projectName} setProjectName={setProjectName} onCreated={onProjectCreated} ref={activeImportRef}/>
                ) : importType === "SchILD" ? (
                    <CreateProjectFromSchildComp setCanCreateProject={setCanCreateProject} projectName={projectName} setProjectName={setProjectName} onCreated={onProjectCreated} ref={activeImportRef}/>
                ) : importType === "Untis" ? (
                    <CreateProjectFromUntisComp setCanCreateProject={setCanCreateProject} projectName={projectName} setProjectName={setProjectName} onCreated={onProjectCreated} ref={activeImportRef}/>
                ) : (
                    <div className="project-modal-type-selectors">
                        <div onClick={() => setImportType("Custom")} className="project-modal-type-selector button">
                            <p>{getTranslated("projects.types.custom")}</p>
                        </div>
                        <div onClick={() => setImportType("ProjectFile")} className="project-modal-type-selector button">
                            <p>{getTranslated("projects.types.project_file")}</p>
                        </div>
                        <div onClick={() => setImportType("SchILD")} className="project-modal-type-selector button">
                            <p>{getTranslated("projects.types.schild")}</p>
                        </div>
                        <div onClick={() => setImportType("Untis")} className="project-modal-type-selector button">
                            <p>{getTranslated("projects.types.untis")}</p>
                        </div>
                    </div>
                )}
            </>
        </Modal>
    )

}

export default CreateProjectModalComp;