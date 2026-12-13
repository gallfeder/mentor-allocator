import {MallocState, StateProject} from "../../States/MallocState";
import {CreateMentorLessonOptimisticPayload} from "../MallocAction";
import {ProjectId, Student} from "../../../../../shared/types";

const createMentorLessonOptimisticAction = (state: MallocState, payload: CreateMentorLessonOptimisticPayload): MallocState => {

    const stateProject: StateProject | undefined = state.projects.get(payload.projectId);
    if (!stateProject) {
        return { ...state };
    }

    stateProject.mentorLessons.set(payload.predictedMentorLessonId, {
        id: payload.predictedMentorLessonId,
        day: payload.day,
        lesson: payload.lesson,
        teacherId: payload.teacherId,
        grade: payload.grade
    });

    for (const studentId of payload.studentIds) {
        const student: Student | undefined = stateProject.students.get(studentId);
        if (!student) {
            continue;
        }
        stateProject.students.set(studentId, {
            ...student, mentorLessonId:
            payload.predictedMentorLessonId
        });
    }

    const projects: Map<ProjectId, StateProject> = new Map(state.projects);
    projects.set(payload.projectId, stateProject);

    return {
        ...state,
        projects: projects
    }

}

export default createMentorLessonOptimisticAction;