import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";
import {useImperativeHandle, useState} from "react";
import {ExportProjectModalProps} from "./ExportProjectModal";
import {Course} from "../../../../../shared/types";
import GradesFilterComp from "./Comps/GradesFilterComp";

const ExportPdfListComp =
    ({ onExported, project, ref, setIsExporting, exportDestinationPath }: ExportProjectModalProps) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    const projectGrades: Set<string> = new Set<string>(project.courses.values().map((course: Course) => course.grade));
    const [restrictedGradesExport, setRestrictedGradesExport] = useState<Set<string>>(projectGrades);

    const [titleOverride, setTitleOverride] = useState<string>(project.name);
    const [includeTitlePage, setIncludeTitlePage] = useState<boolean>(true);

    function exportPdfList() {
        setIsExporting(true);
        window.electronAPI.exportProject(project.id, {
            type: "PDFList", parameters: {
                destination: exportDestinationPath,
                titleOverwrite: titleOverride.trim().length > 0 ? titleOverride : undefined,
                includeTitlePage: includeTitlePage,
                grades: restrictedGradesExport.size > 0 ? restrictedGradesExport : undefined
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
                <p>{getTranslated("projects.name_override")}</p>
                <input value={titleOverride} onChange={(e) => setTitleOverride(e.currentTarget.value)} type="text"/>
            </div>

            <GradesFilterComp projectGrades={projectGrades} restrictedGradesExport={restrictedGradesExport} setRestrictedGradesExport={setRestrictedGradesExport}/>

            <div className="export-option">
                <p>{getTranslated("export.include_title_page")}</p>
                <input type="checkbox" checked={includeTitlePage}
                       onChange={(e) => setIncludeTitlePage(e.currentTarget.checked)}/>
            </div>
        </>
    )

}

export default ExportPdfListComp;