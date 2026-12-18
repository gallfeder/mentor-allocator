import {app, BrowserWindow, dialog} from "electron"
import {accessSync, existsSync, readFileSync, stat, unlink, writeFile} from "node:fs";
import constants from "node:constants";
import path from "node:path";

let mainWindow: BrowserWindow;

export const setMainWindow = (w: BrowserWindow) => {
    mainWindow = w;
}

const storedPath = path.join(app.getPath("userData"), "last_selected_dir_path.txt");

let filePathDirCache: string | undefined = undefined;
const getLastPath = async (): Promise<string> => {
    if (!filePathDirCache) {
        try {
            const buff= readFileSync(storedPath);
            filePathDirCache = buff.toString('utf8');
        } catch (e) {
            console.info(`Could not retrieve stored last path: ${e}`);
            return app.getPath("downloads");
        }
    }
    if (!existsSync(filePathDirCache)) {
        filePathDirCache = undefined;
        return app.getPath("downloads");
    }
    if (!await isDirectory(filePathDirCache)) {
        filePathDirCache = undefined;
        return app.getPath("downloads");
    }

    return filePathDirCache;
}
const setLastPath = (p: string) => {
    filePathDirCache = p;

    writeFile(storedPath, filePathDirCache, err => {
        if (err != null) {
            console.error(`Encountered error while saving last path to fs: ${err}`);
            unlink(storedPath, rmErr => {
                if (rmErr) {
                    console.error(`Failed to remove invalidly written cache: ${rmErr}!`);
                }
            });
        }
    });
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
    setLastPath(path.dirname(filePath))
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
    setLastPath(path.dirname(filePath))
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
                resolve(false);
                return;
            }
            resolve(stats.isDirectory());
        });
    });
}
