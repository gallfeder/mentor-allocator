import {MallocState, StateProject} from "../../../../Models/States/MallocState";
import {DeleteStudentsGroupPayload} from "../MallocAction";
import {ProjectId} from "../../../../../shared/types";

const deleteStudentsGroupAction = (state: MallocState, payload: DeleteStudentsGroupPayload): MallocState => {

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    const stateProject: StateProject | undefined = newProjects.get(payload.projectId);
    if (!stateProject) {
        return { ...state };
    }

    stateProject.studentGroups.delete(payload.studentGroupId);

    return {
        ...state,
        projects: newProjects
    }

}

export default deleteStudentsGroupAction;