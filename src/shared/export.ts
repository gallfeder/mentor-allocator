import {MentorLessonID, TeacherID} from "./types";

interface PDFExport {
    destination: string;
    titleOverwrite?: string;
    grades?: Set<string>;
}

export interface PDFListExportParameters extends PDFExport {
    includeTitlePage?: boolean;
}

export type DaltonPhase = [number, number];

export interface PDFCheckGridExportParameters extends PDFExport{
    phasesBounds: DaltonPhase[];
    phasesNameOverwrite?: string;
    extraRowsPerStudent?: number;
    teachersFilter?: Set<TeacherID>;
    mentorLessonsFilter?: Set<MentorLessonID>;
    mergeExtraRows?: boolean;
}

export interface ProjectFileExportParameters {
    destination?: string;
    openFileLocation?: boolean;
    leanExport?: boolean;
}

export type ExportType = PDFListExportType | PDFCheckGridExportType | ProjectFileExportType;
export type PDFListExportType = "PDFList";
export type PDFCheckGridExportType = "PDFCheckGrid";
export type ProjectFileExportType = "ProjectFile";

export type ExportSettings =
    { type: PDFListExportType, parameters: PDFListExportParameters } |
    { type: PDFCheckGridExportType, parameters: PDFCheckGridExportParameters } |
    { type: ProjectFileExportType, parameters: ProjectFileExportParameters };
