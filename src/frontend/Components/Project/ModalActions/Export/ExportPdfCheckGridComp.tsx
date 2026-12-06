import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";
import PhasesBoundComp from "./Comps/PhasesBoundComp";
import {Course, MentorLesson, Teacher, TeacherId} from "../../../../../shared/types";
import {useEffect, useImperativeHandle, useMemo, useState} from "react";
import {DaltonPhase} from "../../../../../shared/export";
import {ExportProjectModalProps} from "./ExportProjectModal";
import {getTeacherName} from "../../../../Helpers/teacherHelpers";
import GradesFilterComp from "./Comps/GradesFilterComp";

const ExportPdfCheckGridComp =
    ({ onExported, project, ref, setIsExporting, exportDestinationPath }: ExportProjectModalProps) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    const projectGrades: Set<string> = new Set<string>(project.courses.values().map((course: Course) => course.grade));
    const [restrictedGradesExport, setRestrictedGradesExport] = useState<Set<string>>(projectGrades);

    const [titleOverride, setTitleOverride] = useState<string>(project.name);
    const [daltonPhases, setDaltonPhases] = useState<DaltonPhase[]>(getDaltonPhasesDefault);
    const [phasesNameOverride, setPhasesNameOverride] = useState<string>(localStorage.getItem("export-pdf-checkgrid-phase-name-override") ?? "");
    const [extraRowsPerStudent, setExtraRowsPerStudent] = useState<number>(1);
    const [connectExtraRows, setConnectExtraRows] = useState<boolean>(false);

    function getDaltonPhasesDefault() {
        const daltonPhases: string | null = localStorage.getItem("export-pdf-checkgrid-dalton-phases");
        if (!daltonPhases) {
            return [[1, 10]];
        }
        return JSON.parse(daltonPhases);
    }

    useEffect(() => {
        localStorage.setItem("export-pdf-checkgrid-dalton-phases", JSON.stringify(daltonPhases));
    }, [daltonPhases]);

    useEffect(() => {
        localStorage.setItem("export-pdf-checkgrid-phase-name-override", phasesNameOverride);
    }, [phasesNameOverride]);

    const teachers: Teacher[] = useMemo(() => {
        return Array.from(project.teachers.values().filter((teacher: Teacher) => {
            const grades: string[] = Array.from(project.mentorLessons.values())
                .filter((mentorLesson: MentorLesson) => mentorLesson.teacherId === teacher.id)
                .map((mentorLesson: MentorLesson) => mentorLesson.grade);
            for (const grade of grades) {
                if (restrictedGradesExport.has(grade)) {
                    return true;
                }
            }

            return false;
        }));
    }, [project, restrictedGradesExport]);
    const [teacherFilters, setTeacherFilters] = useState<TeacherId[]>(teachers.map((teacher: Teacher) => teacher.id));

    function exportPfdCheckGrid() {
        setIsExporting(true);
        window.electronAPI.exportProject(project.id, {
            type: "PDFCheckGrid", parameters: {
                destination: exportDestinationPath,
                titleOverwrite: titleOverride.trim().length > 0 ? titleOverride : undefined,
                grades: restrictedGradesExport.size > 0 ? restrictedGradesExport : undefined,
                phasesBounds: daltonPhases.map((daltonPhase: DaltonPhase) => [daltonPhase[0] - 1, daltonPhase[1]]),
                phasesNameOverwrite: phasesNameOverride.length > 0 ? phasesNameOverride : undefined,
                extraRowsPerStudent: extraRowsPerStudent,
                mergeExtraRows: connectExtraRows,
                teachersFilter: new Set<TeacherId>(teacherFilters),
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
        exportProject: exportPfdCheckGrid,
    }));

    return (
        <>
            <hr className="line"/>
            <div className="export-option">
                <p>{getTranslated("projects.name_override")}</p>
                <input value={titleOverride} onChange={(e) => setTitleOverride(e.currentTarget.value)} type="text"/>
            </div>

            <GradesFilterComp projectGrades={projectGrades} restrictedGradesExport={restrictedGradesExport} setRestrictedGradesExport={setRestrictedGradesExport}/>

            <div className="export-option start-beginning">
                <p>{getTranslated("export.phases_bounds")}<span className="required-field">*</span></p>
                <PhasesBoundComp setDaltonPhases={setDaltonPhases} daltonPhases={daltonPhases}/>
            </div>

            <div className="export-option">
                <p>{getTranslated("export.extra_rows_per_student")}</p>
                <input type="number" placeholder="1" value={extraRowsPerStudent} min={0} max={25}
                       onChange={(e) => setExtraRowsPerStudent(Number(e.currentTarget.value))}/>
            </div>

            <div className="export-option">
                <p>{getTranslated("export.connect_extra_rows")}</p>
                <input type="checkbox" checked={connectExtraRows} disabled={!(extraRowsPerStudent > 0)}
                       onChange={(e) => setConnectExtraRows(e.currentTarget.checked)}/>
            </div>

            <div className="export-option">
                <p>{getTranslated("export.phases_name_override")}</p>
                <input type="text" placeholder={getTranslated("export.phase")}
                       value={phasesNameOverride} onChange={(e) => setPhasesNameOverride(e.currentTarget.value)}/>
            </div>

            <div className="export-option">
                <p>{getTranslated("export.teacher_filters")}</p>
                <select multiple size={1} value={teacherFilters.map((teacherId: TeacherId) => String(teacherId))}
                        onChange={(e) => {
                            setTeacherFilters(Array.from(e.target.selectedOptions, (option) => option.value) as unknown as TeacherId[])
                        }}>
                    {teachers.map((teacher: Teacher) => {
                        return <option key={teacher.id} value={teacher.id}>{getTeacherName(teacher)}</option>
                    })}
                </select>
            </div>
        </>
    )

}

export default ExportPdfCheckGridComp;