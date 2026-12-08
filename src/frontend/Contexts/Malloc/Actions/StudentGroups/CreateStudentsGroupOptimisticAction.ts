import {MallocState, StateProject} from "../../../../Models/States/MallocState";
import {CreateStudentsGroupOptimisticPayload} from "../MallocAction";
import {ProjectId, StudentGroup, StudentGroupId} from "../../../../../shared/types";

const createStudentsGroupOptimisticAction = (state: MallocState, payload: CreateStudentsGroupOptimisticPayload): MallocState => {

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    const stateProject: StateProject | undefined = newProjects.get(payload.projectId);
    if (!stateProject) {
        return state;
    }

    const studentGroup: StudentGroup = {
        id: payload.predictedStudentGroupsId,
        studentIDs: []
    };

    const studentGroups: Map<StudentGroupId, StudentGroup> = new Map(stateProject.studentGroups);
    studentGroups.set(payload.predictedStudentGroupsId, studentGroup);
    stateProject.studentGroups = studentGroups;

    newProjects.set(payload.projectId, stateProject);

    return {
        ...state,
        projects: newProjects
    }

}

export default createStudentsGroupOptimisticAction;