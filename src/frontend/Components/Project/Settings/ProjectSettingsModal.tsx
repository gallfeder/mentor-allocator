import Modal from "../../Generic/Modal/Modal";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";
import ProjectSettingsSidebar from "./ProjectSettingsSidebar";
import ProjectSettingsTabsComp from "./ProjectSettingsTabsComp";
import {useState} from "react";
import "./ProjectSettings.css";

interface Props {
    onClosed: () => void;
}

export type ProjectSettingsTabs = "student-groups";

const ProjectSettingsModal = (props: Props) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    const [projectSettingsTab, setProjectSettingsTab] = useState<ProjectSettingsTabs>("student-groups");

    return (
        <Modal modalSize="screen-overlay" onClosed={props.onClosed}
               header={
                   <h2>{getTranslated("projects.settings.header")}</h2>
               }
               footer={
                   <></>
               }
        >
            <div className="project-settings">
                <ProjectSettingsSidebar projectSettingsTab={projectSettingsTab} setProjectSettingsTab={setProjectSettingsTab}/>
                <ProjectSettingsTabsComp projectSettingsTab="student-groups"/>
            </div>
        </Modal>
    )

}

export default ProjectSettingsModal;