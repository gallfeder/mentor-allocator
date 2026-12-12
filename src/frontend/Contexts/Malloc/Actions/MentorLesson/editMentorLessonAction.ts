import {MallocState, StateProject} from "../../States/MallocState";
import {EditMentorLessonPayload} from "../MallocAction";
import {MentorLesson, ProjectId} from "../../../../../shared/types";

const editMentorLessonAction = (state: MallocState, payload: EditMentorLessonPayload): MallocState => {

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    const stateProject: StateProject | undefined = newProjects.get(payload.projectId);
    if (!stateProject) {
        return state;
    }

    const mentorLesson: MentorLesson | undefined = stateProject.mentorLessons.get(payload.mentorLessonId);
    if (!mentorLesson) {
        return state;
    }

    stateProject.mentorLessons.set(payload.mentorLessonId, {
        ...mentorLesson,
        day: payload.day ?? mentorLesson.day,
        lesson: payload.lesson ?? mentorLesson.lesson,
        teacherId: payload.teacherId ?? mentorLesson.teacherId
    });

    return {
        ...state,
        projects: newProjects
    }

}

export default editMentorLessonAction;