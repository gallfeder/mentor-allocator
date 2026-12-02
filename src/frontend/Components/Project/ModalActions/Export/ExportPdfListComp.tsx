import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";
import {useImperativeHandle, useState} from "react";
import {ExportProjectModalProps} from "./ExportProjectModal";

const ExportPdfListComp =
    ({ onExported, project, ref, setIsExporting, restrictedGrades, titleOverride, exportDestinationPath }: ExportProjectModalProps) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    const [includeTitlePage, setIncludeTitlePage] = useState<boolean>(true);

    function exportPdfList() {
        setIsExporting(true);
        window.electronAPI.exportProject(project.id, {
            type: "PDFList", parameters: {
                destination: exportDestinationPath,
                titleOverwrite: titleOverride.trim().length > 0 ? titleOverride : undefined,
                includeTitlePage: includeTitlePage,
                grades: restrictedGrades.size > 0 ? restrictedGrades : undefined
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
        exportProject: exportPdfList
    }))

    return (
        <>
            <hr className="line"/>
            <div className="export-option">
                <p>{getTranslated("export.include_title_page")}</p>
                <input type="checkbox" checked={includeTitlePage}
                       onChange={(e) => setIncludeTitlePage(e.currentTarget.checked)}/>
            </div>
        </>
    )

}

export default ExportPdfListComp;