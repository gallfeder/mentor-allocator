import {app, BrowserWindow, dialog} from "electron"
import {accessSync} from "node:fs";
import constants from "node:constants";
import path from "node:path";

let mainWindow: BrowserWindow;

export const setMainWindow = (w: BrowserWindow) => {
    mainWindow = w;
}

export const queryUserForFilePath = async (title = "Please select a file!"): Promise<string | undefined> => {
    const result = await dialog.showOpenDialog(mainWindow, {
        title: title,
        defaultPath: app.getPath("home"),
    });
    if (result.canceled) {
        console.info("User canceled selecting a file.");
        return undefined;
    }

    const filePath = result.filePaths[0];
    return checkFilePermissions(filePath) ? filePath : undefined;
}

export const queryUserForDirectoryPath = async (title = "Please select a directory!"): Promise<string | undefined> => {
    const result = await dialog.showOpenDialog(mainWindow, {
        title: title,
        properties: ["openDirectory", "createDirectory"],
        defaultPath: app.getPath("home"),
    });
    if (result.canceled) {
        console.info("User canceled selecting a file.");
        return undefined;
    }

    const filePath = result.filePaths[0];
    return checkFilePermissions(filePath) ? filePath : undefined;
}

const checkFilePermissions = (filePath: string): boolean => {
    try {
        accessSync(filePath, constants.R_OK);
        accessSync(filePath, constants.W_OK);
        return true;
    } catch (e) {
        console.info(`Check for file permissions failed for ${filePath}: ${e}`);
        return false;
    }
}

export const queryUserForSaveFilePath = async (name: string): Promise<string | undefined> => {
    const result = await dialog.showSaveDialog(mainWindow, {
        defaultPath: path.join(app.getPath("home"), name)
    });
    if (result.canceled) {
        console.info("User canceled setting a file to save at!");
        return undefined;
    }
    return checkFilePermissions(path.dirname(result.filePath)) ? result.filePath : undefined;
}
