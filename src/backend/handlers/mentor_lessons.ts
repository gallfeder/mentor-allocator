import {Day, MentorLesson, MentorLessonID, ProjectID, StudentID, TeacherID} from "../../shared/types";
import {
    createMentorLessonInProject,
    deleteMentorLesson,
    editMentorLessonInProject,
    getMentorLessonsOfProject
} from "../application/projects";
import {IpcMainInvokeEvent} from "electron";

export const getProjectMentorLessonsHandler = async (_event: IpcMainInvokeEvent, project: ProjectID): Promise<MentorLesson[]> => {
    if (project == "") {
        return [];
    }
    return getMentorLessonsOfProject(project);
}

export const createMentorLessonHandler = async (_event: IpcMainInvokeEvent, projectID: ProjectID, day: Day, lesson: number, teacherID: TeacherID, grade: string, initiallyAllocatedStudentIDs?: StudentID[]): Promise<MentorLessonID | undefined> => {
    return createMentorLessonInProject(projectID, day, lesson, teacherID, grade, initiallyAllocatedStudentIDs);
}

export const editMentorLessonHandler = async (_event: IpcMainInvokeEvent, project: ProjectID, mentorLesson: MentorLessonID, day?: Day, lesson?: number, teacher?: TeacherID, grade?: string): Promise<MentorLesson | undefined> =>{
    return editMentorLessonInProject(project, mentorLesson, day, lesson, teacher, grade);
}

export const deleteMentorLessonHandler = (_event: IpcMainInvokeEvent, project: ProjectID, id: MentorLessonID): Promise<boolean> => {
    return deleteMentorLesson(project, id);
}

