import {MallocState, StateProject} from "../../States/MallocState";
import {DeleteProjectPayload} from "../MallocAction";
import {ProjectId} from "../../../../../shared/types";

const deleteProjectAction = (state: MallocState, payload: DeleteProjectPayload): MallocState => {

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    newProjects.delete(payload.projectId);

    return {
        ...state,
        projects: newProjects,
    }

}

export default deleteProjectAction;