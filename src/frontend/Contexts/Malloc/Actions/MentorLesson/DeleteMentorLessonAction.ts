import {MallocState, StateProject} from "../../States/MallocState";
import {DeleteMentorLessonPayload} from "../MallocAction";
import {MentorLesson, ProjectId, Student} from "../../../../../shared/types";

const deleteMentorLessonAction = (state: MallocState, payload: DeleteMentorLessonPayload): MallocState => {

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    const stateProject: StateProject | undefined = newProjects.get(payload.projectId);
    if (!stateProject) {
        return state;
    }

    const mentorLesson: MentorLesson | undefined = stateProject.mentorLessons.get(payload.mentorLessonId);
    if (!mentorLesson) {
        return state;
    }

    stateProject.students.forEach((student: Student) => {
        if (student.mentorLessonId === payload.mentorLessonId) {
            student.mentorLessonId = -1;
        }
    });
    console.log(stateProject.students);
    stateProject.mentorLessons.delete(payload.mentorLessonId);

    return {
        ...state,
        projects: newProjects
    }

}

export default deleteMentorLessonAction;