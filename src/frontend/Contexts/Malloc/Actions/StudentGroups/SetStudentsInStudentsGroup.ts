import {MallocState, StateProject} from "../../../../Models/States/MallocState";
import {SetStudentsInStudentsGroupPayload} from "../MallocAction";
import {ProjectId, StudentGroup} from "../../../../../shared/types";

const setStudentsInStudentsGroup = (state: MallocState, payload: SetStudentsInStudentsGroupPayload): MallocState => {

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    const stateProject: StateProject | undefined = newProjects.get(payload.projectId);
    if (!stateProject) {
        return { ...state };
    }

    const studentGroup: StudentGroup | undefined = stateProject.studentGroups.get(payload.studentGroupId);
    if (!studentGroup) {
        return { ...state };
    }

    studentGroup.studentIDs = payload.studentIds;
    stateProject.studentGroups.set(payload.studentGroupId, studentGroup);

    return {
        ...state,
        projects: newProjects
    }

}

export default setStudentsInStudentsGroup;