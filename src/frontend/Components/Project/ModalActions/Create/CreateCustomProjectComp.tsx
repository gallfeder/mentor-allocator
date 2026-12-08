import {CreateProjectCompProps} from "./CreateProjectModalComp";
import {useEffect, useImperativeHandle} from "react";
import {ProjectId} from "../../../../../shared/types";
import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";

const CreateCustomProjectComp = ({ setCanCreateProject, projectName, setProjectName, onCreated, ref }: CreateProjectCompProps) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    function createProject(): void {
        window.electronAPI.createProject(projectName).then((projectId: ProjectId | undefined) => {
            onCreated(projectId);
        });
    }

    useEffect(() => {
        setCanCreateProject(projectName.trim().length > 0);
    }, [setCanCreateProject, projectName]);

    useImperativeHandle(ref, () => ({
        createProject
    }));

    return (
        <div className="custom-import-type">
            <div className="form-row import-option">
                <h3>{getTranslated("projects.name")}<span className="required-field">*</span></h3>
                <input value={projectName} onChange={(e) => setProjectName(e.currentTarget.value)}
                       className="input" type="text" placeholder={getTranslated("projects.name")}/>
            </div>
        </div>
    )

}

export default CreateCustomProjectComp;