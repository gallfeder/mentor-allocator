import {MallocState, StateProject} from "../../States/MallocState";
import {EditStudentsGroupPayload} from "../MallocAction";
import {MentorLessonId, ProjectId, Student, StudentGroup, StudentId} from "../../../../../shared/types";
import getSharedMentorLesson from "../../../../../shared/getSharedMentorLesson";

const editStudentsGroupAction = (state: MallocState, payload: EditStudentsGroupPayload): MallocState => {

    if (!state.projects.has(payload.projectId)) {
        return state;
    }

    const newProjects: Map<ProjectId, StateProject> = new Map(state.projects);
    const stateProject: StateProject = newProjects.get(payload.projectId)!;

    const studentGroup: StudentGroup | undefined = stateProject.studentGroups.get(payload.studentGroupId);
    if (!studentGroup) {
        return state;
    }

    const students: Student[] = studentGroup.studentIDs.filter((studentId: StudentId) => stateProject.students.has(studentId))
        .map((studentId: StudentId) => stateProject.students.get(studentId)!);
    const sharedMentorLessonId: MentorLessonId | undefined = getSharedMentorLesson(students);

    for (const addingStudentId of payload.addStudentIds) {
        const student: Student | undefined = stateProject.students.get(addingStudentId);
        if (!student) {
            continue;
        }

        if (student.mentorLessonId !== sharedMentorLessonId) {
            stateProject.students.set(student.id, { ...student, mentorLessonId: -1 });
        }

        studentGroup.studentIDs.push(student.id);
    }

    for (const deletingStudentId of payload.removeStudentIds) {
        const idx: number = studentGroup.studentIDs.indexOf(deletingStudentId);
        if (idx === -1) {
            continue;
        }

        studentGroup.studentIDs.splice(idx, 1);
    }

    stateProject.studentGroups.set(payload.studentGroupId, studentGroup);

    return {
        ...state,
        projects: newProjects
    }

}

export default editStudentsGroupAction;