import ProjectGradesSidebarComp from "./Grades/ProjectGradesSidebarComp";
import settingsIcon from "../../../../public/settings-icon.svg";
import {useState} from "react";
import ProjectSettingsModal from "../../Settings/ProjectSettingsModal";

const ProjectViewSidebarComp = () => {

    const [isShowingSettings, setIsShowingSettings] = useState<boolean>(true);

    return (
        <div className="project-view-sidebar panel">
            <ProjectGradesSidebarComp/>

            <div className="bottom-collection">
                <img src={settingsIcon} alt="Settings" className="icon clickable" height={48}
                     onClick={() => setIsShowingSettings((prev: boolean) => !prev)}/>
            </div>

            { isShowingSettings && <ProjectSettingsModal onClosed={() => setIsShowingSettings(false)}/> }
        </div>
    )

}

export default ProjectViewSidebarComp;