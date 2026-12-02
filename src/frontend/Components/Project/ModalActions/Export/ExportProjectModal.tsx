import Modal from "../../../Generic/Modal/Modal";
import {Course} from "../../../../../shared/types";
import "./ExportProject.css"
import {Dispatch, Ref, SetStateAction, useRef, useState} from "react";
import {StateProject} from "../../../../Models/States/MallocState";
import {ExportType} from "../../../../../shared/export";
import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";
import ExportPdfListComp from "./ExportPdfListComp";
import ExportPdfCheckGridComp from "./ExportPdfCheckGridComp";

export interface ExportProjectHandle {
    exportProject: () => void;
}

interface Props {
    project: StateProject;
    onClosed: () => void;
}

export interface ExportProjectModalProps {
    project: StateProject;
    onExported: () => void;
    ref: Ref<ExportProjectHandle>;

    setIsExporting: Dispatch<SetStateAction<boolean>>;
    exportDestinationPath: string;
    restrictedGrades: Set<string>;
    titleOverride: string;
}

const ExportProjectModal = (props: Props) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    const activeExportRef = useRef<ExportProjectHandle | null>(null);

    const [exportTypeValue, setExportTypeValue] = useState<ExportType | undefined>();

    const [isExporting, setIsExporting] = useState<boolean>(false);
    const [exportDestinationPath, setExportDestinationPath] = useState<string>("");

    const projectGrades: Set<string> = new Set<string>(props.project.courses.values().map((course: Course) => course.grade));
    const [restrictedGradesExport, setRestrictedGradesExport] = useState<Set<string>>(projectGrades);

    const [titleOverride, setTitleOverride] = useState<string>(props.project.name);

    async function chooseDestinationPath() {
        const destinationPath: string | undefined = await window.electronAPI.getDirectoryPathFromUser("Project export destination");
        if (!destinationPath) {
            return;
        }

        setExportDestinationPath(destinationPath);
    }

    function canExportProject(): boolean {
        if (isExporting) {
            return false;
        }

        if (exportTypeValue === "PDFList") {
            return exportDestinationPath.trim().length > 0;
        } else if (exportTypeValue === "PDFCheckGrid") {
            return exportDestinationPath.trim().length > 0;
        }

        return false;
    }

    function exportProject() {
        activeExportRef.current?.exportProject();
    }

    function onCancel() {
        if (exportTypeValue === undefined) {
            props.onClosed();
        } else {
            setExportTypeValue(undefined);
        }
    }

    function onExported() {
        props.onClosed();
    }

    return (
        <Modal onClosed={props.onClosed} modalSize="modal-medium"
               header={
                   <h2>{getTranslated("projects.export")}</h2>
               }
               footer={
                   <div className="export-project-footer-actions">
                       <button onClick={exportProject} disabled={!canExportProject()} className="button primary">{getTranslated("actions.export")}</button>
                       <button onClick={onCancel} className="button normal">{getTranslated("actions.cancel")}</button>
                   </div>
               }
        >
            <div className="export-project-modal">
                { exportTypeValue !== undefined && (
                    <>
                        <div className="export-option">
                            <p>{getTranslated("general.destination")}<span className="required-field">*</span></p>
                            <div className="export-option-nested">
                                <button onClick={chooseDestinationPath} className="button normal">{getTranslated("actions.choose_destination")}</button>
                                <p className="hint">{exportDestinationPath.trim().length > 0 ? exportDestinationPath : getTranslated("general.no_path_chosen")}</p>
                            </div>
                        </div>

                        <div className="export-option">
                            <p>{getTranslated("projects.name_override")}</p>
                            <input value={titleOverride} onChange={(e) => setTitleOverride(e.currentTarget.value)} type="text"/>
                        </div>

                        <div className="export-option">
                            <p>{getTranslated("export.grades_filter")}</p>
                            <select multiple size={1} value={Array.from(restrictedGradesExport)} onChange={(e) => {
                                const values: Set<string> = new Set<string>(Array.from(e.target.selectedOptions, (option) => option.value));
                                setRestrictedGradesExport(values);
                            }}>
                                {Array.from(projectGrades.values()).map((grade: string) => {
                                    return <option key={grade} id={grade} value={grade}>{grade}</option>
                                })}
                            </select>
                        </div>
                    </>
                ) }

                {
                    exportTypeValue === "ProjectFile" ? (
                        <></>
                    ) : exportTypeValue === "PDFList" ? (
                        <ExportPdfListComp ref={activeExportRef} setIsExporting={setIsExporting} project={props.project} onExported={onExported}
                                           exportDestinationPath={exportDestinationPath} restrictedGrades={restrictedGradesExport} titleOverride={titleOverride}/>
                    ) : exportTypeValue === "PDFCheckGrid" ? (
                        <ExportPdfCheckGridComp ref={activeExportRef} setIsExporting={setIsExporting} project={props.project} onExported={onExported}
                                                exportDestinationPath={exportDestinationPath} restrictedGrades={restrictedGradesExport} titleOverride={titleOverride}/>
                    ) : (
                        <div className="project-modal-type-selectors">
                            <div onClick={() => setExportTypeValue("ProjectFile")} className="project-modal-type-selector button">
                                <p>{getTranslated("export.types.project_file")}</p>
                            </div>

                            <div onClick={() => setExportTypeValue("PDFList")} className="project-modal-type-selector button">
                                <p>{getTranslated("export.types.pdf_list")}</p>
                            </div>

                            <div onClick={() => setExportTypeValue("PDFCheckGrid")} className="project-modal-type-selector button">
                                <p>{getTranslated("export.types.pdf_checkgrid")}</p>
                            </div>
                        </div>
                    )
                }
            </div>
        </Modal>
    )

}

export default ExportProjectModal;