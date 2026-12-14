import {MallocState, StateProject} from "../../States/MallocState";
import {OverrideMentorLessonPayload} from "../MallocAction";
import {ProjectId} from "../../../../../shared/types";

const overrideMentorLessonAction = (state: MallocState, payload: OverrideMentorLessonPayload): MallocState => {

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    const stateProject: StateProject | undefined = newProjects.get(payload.projectId);
    if (!stateProject) {
        return state;
    }

    stateProject.mentorLessons.set(payload.mentorLessonId, { ...payload.mentorLesson, id: payload.mentorLessonId });

    return {
        ...state,
        projects: newProjects
    }

}

export default overrideMentorLessonAction;