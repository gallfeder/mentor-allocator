import {MallocState, StateProject} from "../../States/MallocState";
import {UpdateStudentsGroupBasedOnReturnType} from "../MallocAction";
import {ProjectId} from "../../../../../shared/types";

const updateStudentsGroupBasedOnReturnType = (state: MallocState, payload: UpdateStudentsGroupBasedOnReturnType): MallocState => {

    if (!state.projects.has(payload.projectId)) {
        return state;
    }

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    const stateProject: StateProject = newProjects.get(payload.projectId)!;

    if (payload.studentGroupId === payload.studentGroupReturnType.studentGroupID) {
        stateProject.studentGroups.set(payload.studentGroupId, payload.studentGroupReturnType.studentGroup);
    } else {
        stateProject.studentGroups.delete(payload.studentGroupId);
        stateProject.studentGroups.set(payload.studentGroupReturnType.studentGroupID, payload.studentGroupReturnType.studentGroup);
    }

    for (const updatedStudent of payload.studentGroupReturnType.studentGroupMembers) {
        stateProject.students.set(updatedStudent.id, updatedStudent);
    }

    return {
        ...state,
        projects: newProjects
    }

}

export default updateStudentsGroupBasedOnReturnType;