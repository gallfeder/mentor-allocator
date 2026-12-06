import {ExportProjectModalProps} from "./ExportProjectModal";
import {useImperativeHandle, useState} from "react";
import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";

const ExportProjectFileComp = (
    { onExported, project, ref, setIsExporting, exportDestinationPath }: ExportProjectModalProps) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    const [openFileLocation, setOpenFileLocation] = useState<boolean>(true);
    const [leanExport, setLeanExport] = useState<boolean>(false);

    function exportProjectFile() {
        setIsExporting(true);
        window.electronAPI.exportProject(project.id, {
            type: "ProjectFile", parameters: {
                destination: exportDestinationPath,
                openFileLocation: openFileLocation,
                leanExport: leanExport
            }
        }).then((succeeded: boolean) => {
            if (succeeded) {
                onExported();
                return;
            }
            setIsExporting(false);
        })
    }

    useImperativeHandle(ref, () => ({
        exportProject: exportProjectFile
    }));

    return (
        <>
            <hr className="line"/>

            <div className="export-option">
                <p>{getTranslated("export.open_file_location_on_complete")}</p>
                <input type="checkbox" checked={openFileLocation} onChange={(e) => setOpenFileLocation(e.currentTarget.checked)}/>
            </div>

            <div className="export-option">
                <p>{getTranslated("export.lean_export")}</p>
                <input type="checkbox" checked={leanExport} onChange={(e) => setLeanExport(e.currentTarget.checked)}/>
            </div>
        </>
    )

}

export default ExportProjectFileComp;