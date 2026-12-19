import {useMallocDispatch, useMallocState} from "../../Contexts/Malloc/States/Hooks";
import {MallocState, StateProject} from "../../Contexts/Malloc/States/MallocState";
import {ProjectId} from "../../../shared/types";
import {useNavigate} from "react-router-dom";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import archiveIcon from "../../public/archive-icon.svg";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import deleteIcon from "../../public/trashcan.svg";
import ConfirmationModal from "../Generic/Modal/ConfirmationModal";
import {useState} from "react";
import {GetTranslatedSignature} from "../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../Contexts/Language/Hooks";
import {createPortal} from "react-dom";

interface Props {
    projectId: ProjectId;
}

const ProjectCardComp = (props: Props) => {

    const mallocState: MallocState = useMallocState();
    const mallocDispatch = useMallocDispatch();
    const navigate = useNavigate();
    const getTranslated: GetTranslatedSignature = useTranslation();

    const stateProject: StateProject | undefined = mallocState.projects.get(props.projectId);

    const [isDeleting, setIsDeleting] = useState<boolean>(false);
    const [isUnarchiving, setIsUnarchiving] = useState<boolean>(false);

    function openProject() {
        if (!stateProject) {
            return;
        }

        if (stateProject.isArchived) {
            setIsUnarchiving(true);
        } else {
            navigate(`projects/${props.projectId}`);
        }
    }

    function deleteProject() {

        window.electronAPI.deleteProject(props.projectId)
            .then((succeeded: boolean) => {
                if (succeeded) {
                    mallocDispatch!({ type: "DELETE_PROJECT", payload: { projectId: props.projectId } });
                }
            })

    }

    function changeArchiveStatus(state: boolean) {
        if (!stateProject) {
            return;
        }

        const previousArchivedState: boolean = stateProject.isArchived;

        mallocDispatch!({ type: "SET_ARCHIVED_STATUS", payload: { projectId: props.projectId, archived: state } });

        window.electronAPI.changeProjectArchiveStatus(props.projectId, state)
            .then((succeeded: boolean) => {
                if (!succeeded) {
                    mallocDispatch!({ type: "SET_ARCHIVED_STATUS", payload: { projectId: props.projectId, archived: previousArchivedState } });
                }
            })
    }

    function archiveProject() {
        changeArchiveStatus(true);
    }

    function unarchiveProject() {
        changeArchiveStatus(false);
        setIsUnarchiving(false);
    }

    return (
        <>
            <div className={`project-card${stateProject?.isArchived ? " archived" : ""}`} onClick={openProject}>
                <h3>{stateProject?.name}</h3>
                <div className="project-footer">
                    <div className="project-meta-data">
                        <p>{stateProject?.lastEdit.toLocaleString("de")}</p>
                    </div>
                    { !stateProject?.isArchived && (
                        <div className="project-actions">
                            <img onClick={(e) => {
                                e.stopPropagation();
                                archiveProject();
                            }} src={archiveIcon} alt="Archive" className="icon clickable"/>
                            <img onClick={(e) => {
                                e.stopPropagation();
                                setIsDeleting(true)
                            }} src={deleteIcon} alt="Delete" className="icon clickable"/>
                        </div>
                    ) }
                </div>
            </div>

            { isDeleting && createPortal(<ConfirmationModal onClosed={() => setIsDeleting(false)} onCancel={() => setIsDeleting(false)}
                                                            isCancelPrimary onConfirm={deleteProject}
                                                            confirmationDescription={getTranslated("projects.delete_confirm_description")}
                                                            confirmationButton={getTranslated("actions.delete")}
                                                            confirmationHeader={getTranslated("projects.delete_header")}/>, document.body) }

            { isUnarchiving && createPortal(<ConfirmationModal onClosed={() => setIsUnarchiving(false)} onCancel={() => setIsUnarchiving(false)}
                                                               isCancelPrimary onConfirm={unarchiveProject}
                                                               confirmationDescription={getTranslated("projects.archiving.unarchiving.description")}
                                                               confirmationButton={getTranslated("projects.archiving.unarchiving.action")}
                                                               confirmationHeader={getTranslated("projects.archiving.unarchiving.header")}/>, document.body) }
        </>
    )

}

export default ProjectCardComp;