
export interface UntisImportParameters {
    pathToGPU001: string;
    pathToGPU015: string;
}

export interface SchILDImportParameters {
    pathToCourses: string;
    pathToStudentCourses: string;
    studentsGrade: string;
    coursesSeparatorOverwrite?: string;
    studentCoursesSeparatorOverwrite?: string;
}

export interface ProjectFileImportParameters {
    filePath: string;
}

export type ImportType = CustomImportType | SchILDImportType | UntisImportType | ProjectFileImportType;
export type CustomImportType = "Custom";
export type SchILDImportType = "SchILD";
export type UntisImportType = "Untis";
export type ProjectFileImportType = "ProjectFile";

export type ImportSettings =
    { type: UntisImportType, parameters: UntisImportParameters } |
    { type: SchILDImportType, parameters: SchILDImportParameters } |
    { type: ProjectFileImportType, parameters: ProjectFileImportParameters };
