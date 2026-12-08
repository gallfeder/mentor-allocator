import {ProjectSettingsTabs} from "./ProjectSettingsModal";
import {Dispatch, SetStateAction} from "react";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";

interface Props {
    projectSettingsTab: ProjectSettingsTabs;
    setProjectSettingsTab: Dispatch<SetStateAction<ProjectSettingsTabs>>;
}

const ProjectSettingsSidebar = (props: Props) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    return (
        <div className="project-settings-sidebar">
            <button className={`button normal${props.projectSettingsTab === "student-groups" ? " active" : ""}`}
                    onClick={() => props.setProjectSettingsTab("student-groups")}>{getTranslated("projects.settings.student_groups.header")}</button>
        </div>
    )

}

export default ProjectSettingsSidebar;