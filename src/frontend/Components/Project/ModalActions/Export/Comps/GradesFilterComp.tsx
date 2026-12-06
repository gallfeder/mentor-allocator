import {GetTranslatedSignature} from "../../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../../Contexts/Language/Hooks";
import {Dispatch, SetStateAction} from "react";

interface Props {
    projectGrades: Set<string>;
    restrictedGradesExport: Set<string>;
    setRestrictedGradesExport: Dispatch<SetStateAction<Set<string>>>;
}

const GradesFilterComp = ({ projectGrades, restrictedGradesExport, setRestrictedGradesExport }: Props) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    return (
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
    )

}

export default GradesFilterComp;