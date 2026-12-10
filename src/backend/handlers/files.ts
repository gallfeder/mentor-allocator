import {checkFilePermissions, queryUserForDirectoryPath, queryUserForFilePath} from "../application/files";
import {IpcMainInvokeEvent} from "electron";

export const getFilePathFromUserHandler = (_event: IpcMainInvokeEvent, title?: string): Promise<string | undefined> => {
    return queryUserForFilePath(title);
}

export const getDirectoryPathFromUserHandler = (_event: IpcMainInvokeEvent, title?: string): Promise<string | undefined> => {
    return queryUserForDirectoryPath(title);
}

export const isUsablePathHandler = (_event: IpcMainInvokeEvent, path: string): Promise<boolean> => {
    return new Promise<boolean>(resolve => resolve(checkFilePermissions(path)));
}
