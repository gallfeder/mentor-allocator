import {ProjectSettingsTabs} from "./ProjectSettingsModal";
import {Dispatch, SetStateAction} from "react";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import groupsIcon from "../../../public/groups-icon.svg";

interface Props {
    projectSettingsTab: ProjectSettingsTabs;
    setProjectSettingsTab: Dispatch<SetStateAction<ProjectSettingsTabs>>;
}

const ProjectSettingsSidebar = (props: Props) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    return (
        <div className="project-settings-sidebar">
            <button className={`button normal${props.projectSettingsTab === "student-groups" ? " active" : ""}`}
                    onClick={() => props.setProjectSettingsTab("student-groups")}>
                <img src={groupsIcon} alt="Groups" className="icon"/>
                <p>{getTranslated("projects.settings.student_groups.header")}</p>
            </button>
        </div>
    )

}

export default ProjectSettingsSidebar;