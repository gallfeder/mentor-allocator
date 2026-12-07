import {ImportedData, StoredProject} from "../../shared/internal_types";
import {ProjectFileImportParameters} from "../../../shared/import";
import {getFile} from "./shared";
import parseJSON from "../../shared/parseJSON";

export const importFromProjectFile = async ({filePath}: ProjectFileImportParameters): Promise<ImportedData | undefined> => {
    if (filePath == "") {
        return undefined;
    }

    const data = await getFile(filePath);
    if (!data) {
        console.info("Failed to facilitate import from project file as reading the file failed!");
        return undefined;
    }

    const json = parseJSON<StoredProject>(data);
    if (!json) {
        return undefined;
    }

    return {
        students: json.students,
        teacher: json.teachers,
        courses: json.courses,
        mentorLessons: json.mentorLessons,
        studentGroups: json.studentGroups,
    }
}
