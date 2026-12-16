import {ProjectID, StudentGroup, StudentGroupID, StudentGroupReturnType, StudentID} from "../../shared/types";
import {
    createStudentGroupInProject,
    deleteStudentGroup,
    editStudentGroupInProject,
    getStudentGroupsOfProject
} from "../application/projects";
import {IpcMainInvokeEvent} from "electron";

export const getStudentGroupsHandler = async (_event: IpcMainInvokeEvent, project: ProjectID): Promise<StudentGroup[]> => {
    if (project == "") {
        return [];
    }
    return getStudentGroupsOfProject(project);
}

export const createStudentGroupHandler = async (_event: IpcMainInvokeEvent, projectID: ProjectID, studentIDs?: StudentID[], unallocateAllInsteadOfRejectOnConflict?: boolean): Promise<StudentGroupReturnType | undefined> => {
    return createStudentGroupInProject(projectID, studentIDs, unallocateAllInsteadOfRejectOnConflict);
}

export const editStudentGroupHandler = async (_event: IpcMainInvokeEvent, project: ProjectID, group: StudentGroupID, addStudents?: StudentID[], removeStudents?: StudentID[], unallocateInsteadOfRejectOnAddConflict?: boolean): Promise<StudentGroupReturnType | undefined> => {
    return editStudentGroupInProject(project, group, addStudents, removeStudents, unallocateInsteadOfRejectOnAddConflict);
}

export const deleteStudentGroupHandler = (_event: IpcMainInvokeEvent, project: ProjectID, id: StudentGroupID): Promise<boolean> => {
    return deleteStudentGroup(project, id);
}

