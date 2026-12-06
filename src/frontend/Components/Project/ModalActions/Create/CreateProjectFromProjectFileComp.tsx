import {useEffect, useImperativeHandle, useState} from "react";
import {ProjectId} from "../../../../../shared/types";
import {CreateProjectCompProps} from "./CreateProjectModalComp";
import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";

const CreateProjectFromProjectFileComp = ({ setCanCreateProject, projectName, setProjectName, onCreated, ref }: CreateProjectCompProps) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    const [filePath, setFilePath] = useState<string>("");

    function createProject() {
        window.electronAPI.createProject(projectName, { type: "ProjectFile", parameters: { filePath: filePath } }).then((projectId: ProjectId | undefined) => {
            onCreated(projectId);
        });
    }

    async function openFilePathLocation() {
        const filePath: string | undefined = await window.electronAPI.getFilePathFromUser("Project file");
        if (!filePath) {
            return;
        }

        setFilePath(filePath);
    }

    useEffect(() => {
        setCanCreateProject(projectName.trim().length > 0 && filePath.trim().length > 0);
    }, [setCanCreateProject, projectName, filePath]);

    useImperativeHandle(ref, () => ({
        createProject
    }));

    return (
        <div className="project-file-import-type">
            <div className="form-row import-option">
                <h3>{getTranslated("projects.name")}<span className="required-field">*</span></h3>
                <input value={projectName} onChange={(e) => setProjectName(e.currentTarget.value)}
                       className="input" type="text" placeholder={getTranslated("projects.name")}/>
            </div>

            <div className="form-row path-import">
                <h3>{getTranslated("general.file_path")}<span className="required-field">*</span></h3>
                <button onClick={openFilePathLocation} className="button normal">{getTranslated("actions.open_file")}</button>
                <p>{filePath.length === 0 ? "" : `(${filePath})`}</p>
            </div>
        </div>
    )

}

export default CreateProjectFromProjectFileComp