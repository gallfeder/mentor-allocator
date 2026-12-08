import {ExportProjectModalProps} from "./ExportProjectModal";
import {useEffect, useImperativeHandle, useState} from "react";
import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";

interface ExportProjectFileCache {
    openFileLocation: boolean;
    leanExport: boolean;
}

const ExportProjectFileComp = (
    { onExported, project, ref, setIsExporting, exportDestinationPath }: ExportProjectModalProps) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    function getExportProjectFileFromCache(): ExportProjectFileCache | null {
        const content: string | null = localStorage.getItem(`${project.id}-export-project-file`);
        if (!content) {
            return null;
        }
        return JSON.parse(content);
    }

    const [openFileLocation, setOpenFileLocation] = useState<boolean>(() => getExportProjectFileFromCache()?.openFileLocation ?? true);
    const [leanExport, setLeanExport] = useState<boolean>(() => getExportProjectFileFromCache()?.leanExport ?? false);

    useEffect(() => {
        const exportProjectFileCache: ExportProjectFileCache = {
            openFileLocation: openFileLocation,
            leanExport: leanExport
        }
        localStorage.setItem(`${project.id}-export-project-file`, JSON.stringify(exportProjectFileCache));
    }, [leanExport, openFileLocation, project.id]);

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