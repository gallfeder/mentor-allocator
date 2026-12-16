import {MallocState, StateProject} from "../../States/MallocState";
import {CreateStudentsGroupFailedPayload} from "../MallocAction";
import {ProjectId, Student} from "../../../../../shared/types";

const createStudentsGroupFailedAction = (state: MallocState, payload: CreateStudentsGroupFailedPayload): MallocState => {

    if (!state.projects.has(payload.projectId)) {
        return state;
    }

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    const stateProject: StateProject | undefined = newProjects.get(payload.projectId)!;

    stateProject.studentGroups.delete(payload.studentGroupId);

    for (const [oldMentorLessonId, studentIds] of payload.previousMentorStudentRelation) {
        for (const studentId of studentIds) {
            const student: Student | undefined = stateProject.students.get(studentId);
            if (!student) {
                continue;
            }
            stateProject.students.set(studentId, { ...student, mentorLessonId: oldMentorLessonId });
        }
    }

    return {
        ...state,
        projects: newProjects
    }

}

export default createStudentsGroupFailedAction;