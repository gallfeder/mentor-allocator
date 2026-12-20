import {useState} from "react";
import {createPortal} from "react-dom";
import CreateProjectModalComp from "../Project/ModalActions/Create/CreateProjectModalComp";
import {GetTranslatedSignature} from "../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../Contexts/Language/Hooks";

const CreateProjectComp = () => {

    const [isCreatingProject, setIsCreatingProject] = useState<boolean>(false);
    const getTranslated: GetTranslatedSignature = useTranslation();

    function onCreatePressed() {
        setIsCreatingProject(true);
    }

    return (
        <div onClick={onCreatePressed} className="create-project button primary">
            <h3>{getTranslated("projects.create")}</h3>
            { isCreatingProject && createPortal(<CreateProjectModalComp onClosed={() => setIsCreatingProject(false)}/>, document.body) }
        </div>
    )

}

export default CreateProjectComp;