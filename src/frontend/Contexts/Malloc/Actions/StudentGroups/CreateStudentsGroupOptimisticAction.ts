import {MallocState, StateProject} from "../../States/MallocState";
import {CreateStudentsGroupOptimisticPayload} from "../MallocAction";
import {MentorLessonId, ProjectId, Student, StudentGroup, StudentId} from "../../../../../shared/types";
import getSharedMentorLesson from "../../../../../shared/getSharedMentorLesson";

const createStudentsGroupOptimisticAction = (state: MallocState, payload: CreateStudentsGroupOptimisticPayload): MallocState => {

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    const stateProject: StateProject | undefined = newProjects.get(payload.projectId);
    if (!stateProject) {
        return state;
    }

    const studentGroup: StudentGroup = {
        id: payload.predictedStudentGroupsId,
        studentIDs: payload.studentIds
    };

    stateProject.studentGroups.set(payload.predictedStudentGroupsId, studentGroup);

    const students: Student[] = payload.studentIds
        .filter((studentId: StudentId) => stateProject.students.has(studentId))
        .map((studentId: StudentId) => stateProject.students.get(studentId)!);
    const sharedMentorLessonId: MentorLessonId | undefined = getSharedMentorLesson(students);

    for (const student of students) {
        if (!sharedMentorLessonId) {
            stateProject.students.set(student.id, { ...student, mentorLessonId: -1 });
        }
    }

    newProjects.set(payload.projectId, stateProject);

    return {
        ...state,
        projects: newProjects
    }

}

export default createStudentsGroupOptimisticAction;