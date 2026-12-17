import {MallocState, StateProject} from "../../States/MallocState";
import {ProjectArchiveStatusPayload} from "../MallocAction";
import {ProjectId} from "../../../../../shared/types";

const setProjectArchivedAction = (state: MallocState, payload: ProjectArchiveStatusPayload): MallocState => {

    if (!state.projects.has(payload.projectId)) {
        return state;
    }

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    const stateProject: StateProject | undefined = newProjects.get(payload.projectId);
    if (!stateProject) {
        return state;
    }

    newProjects.set(payload.projectId, { ...stateProject, isArchived: payload.archived });

    return {
        ...state,
        projects: newProjects,
    }

}

export default setProjectArchivedAction;