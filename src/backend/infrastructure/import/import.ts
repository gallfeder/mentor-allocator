import {ImportSettings} from "../../../shared/import";
import {importFromUntisFiles} from "./untis";
import {ImportedData} from "../../shared/internal_types";
import {importFromSchILDFiles} from "./schild";
import {importFromProjectFile} from "./json";

export const getDataFromImport = async ({type, parameters}: ImportSettings): Promise<ImportedData | undefined> => {

    switch (type) {
        case "Untis":
            return importFromUntisFiles(parameters);
        case "SchILD":
            return importFromSchILDFiles(parameters);
        case "ProjectFile":
            return importFromProjectFile(parameters);
        default:
            console.log("Could not decode import settings!");
            return undefined;
    }
}