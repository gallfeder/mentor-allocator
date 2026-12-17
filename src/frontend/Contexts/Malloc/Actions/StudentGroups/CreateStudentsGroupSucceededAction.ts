import {MallocState, StateProject} from "../../States/MallocState";
import {CreateStudentsGroupSucceededPayload} from "../MallocAction";
import {ProjectId, StudentGroup} from "../../../../../shared/types";

const createStudentsGroupSucceededAction = (state: MallocState, payload: CreateStudentsGroupSucceededPayload): MallocState => {

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    const stateProject: StateProject | undefined = newProjects.get(payload.projectId);
    if (!stateProject) {
        return { ...state };
    }

    const studentsGroup: StudentGroup | undefined = stateProject.studentGroups.get(payload.predictedStudentGroupsId);
    if (!studentsGroup) {
        return { ...state };
    }

    studentsGroup.id = payload.createStudentsGroupResult.studentGroupID;
    stateProject.studentGroups.set(payload.createStudentsGroupResult.studentGroupID, studentsGroup);
    stateProject.studentGroups.delete(payload.predictedStudentGroupsId);
    newProjects.set(payload.projectId, stateProject);

    return {
        ...state,
        projects: newProjects,
    }

}

export default createStudentsGroupSucceededAction;