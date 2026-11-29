import {ProjectFileExportParameters} from "../../../shared/export";
import {Project} from "../../../shared/types";
import {queryUserForSaveFilePath} from "../../application/files";
import {StoredProject} from "../../internal_types";
import {writeFile} from "node:fs";
import {shell} from "electron";

export const exportProjectFile = async (project: Project, {destination, openFileLocation}: ProjectFileExportParameters): Promise<boolean> => {
    if (!destination) {
        destination = await queryUserForSaveFilePath(project.name + ".json")
    }
    if (destination && !/.json$/.test(destination)) {
        destination += ".json";
    }
    if (!destination) {
        return false;
    }
    const storable: StoredProject = {
        ...project,
        lastEdit: project.lastEdit.getTime()
    }

    return new Promise<boolean>(resolve => {
        writeFile(destination, JSON.stringify(storable), err => {
            if (err) {
                console.error(`Encountered error while exporting project to file: ${err}`);
                resolve(false);
                return;
            }
            resolve(true);
            if (openFileLocation) {
                shell.showItemInFolder(destination);
            }
        })
    });
}