import {ProjectSettingsTabs} from "./ProjectSettingsModal";
import StudentGroupsSettingsTabComp from "./Tabs/StudentGroups/StudentGroupsSettingsTabComp";

interface Props {
    projectSettingsTab: ProjectSettingsTabs
}

const ProjectSettingsTabsComp = (props: Props) => {

    return (
        <div className="project-settings-tabs">
            { props.projectSettingsTab === "student-groups" ? (
                <StudentGroupsSettingsTabComp/>
            ) : (
                <></>
            )}
        </div>
    )

}

export default ProjectSettingsTabsComp;