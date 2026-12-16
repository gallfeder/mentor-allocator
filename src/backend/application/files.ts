import {app, BrowserWindow, dialog} from "electron"
import {accessSync, existsSync, stat} from "node:fs";
import constants from "node:constants";
import path from "node:path";

let mainWindow: BrowserWindow;

export const setMainWindow = (w: BrowserWindow) => {
    mainWindow = w;
}

let filePathDirCache: string | undefined = undefined;
const getLastPath = async (): Promise<string> => {
    if (!filePathDirCache) {
        return app.getPath("home");
    }
    if (!existsSync(filePathDirCache)) {
        return app.getPath("home");
    }
    if (!await isDirectory(filePathDirCache)) {
        return app.getPath("home");
    }

    return filePathDirCache;
}

export const queryUserForFilePath = async (title = "Please select a file!"): Promise<string | undefined> => {
    const result = await dialog.showOpenDialog(mainWindow, {
        title: title,
        defaultPath: await getLastPath(),
    });
    if (result.canceled) {
        console.info("User canceled selecting a file.");
        return undefined;
    }

    const filePath = result.filePaths[0];
    if (!checkFilePermissions(filePath)) {
        return undefined;
    }
    filePathDirCache = path.dirname(filePath);
    return filePath;
}

export const queryUserForDirectoryPath = async (title = "Please select a directory!"): Promise<string | undefined> => {
    const result = await dialog.showOpenDialog(mainWindow, {
        title: title,
        properties: ["openDirectory", "createDirectory"],
        defaultPath: await getLastPath(),
    });
    if (result.canceled) {
        console.info("User canceled selecting a file.");
        return undefined;
    }

    const filePath = result.filePaths[0];
    if (!checkFilePermissions(filePath)) {
        console.info("User selected path without sufficient permissions.")
        return undefined;
    }
    if (!await isDirectory(filePath)) {
        console.info("User did not select directory.")
        return undefined;
    }
    filePathDirCache = filePath;
    return filePath;
}

export const checkFilePermissions = (filePath: string): boolean => {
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
        defaultPath: path.join(await getLastPath(), name)
    });
    if (result.canceled) {
        console.info("User canceled setting a file to save at!");
        return undefined;
    }
    return checkFilePermissions(path.dirname(result.filePath)) ? result.filePath : undefined;
}

export const isDirectory = async (path: string): Promise<boolean> => {
    return new Promise<boolean>(resolve => {
        stat(path, (err, stats) => {
            if (err != null) {
                console.log(`Check whether a path is a directory failed while getting stats of path! ${err}`);
                return;
            }
            resolve(stats.isDirectory());
        });
    });
}
