import {MallocState} from "./MallocState";
import {MallocAction} from "../Actions/MallocAction";
import initProjectsAction from "../Actions/Projects/InitProjectsAction";
import initProjectAction from "../Actions/Projects/InitProjectAction";
import allocStudentsAction from "../Actions/MentorLesson/AllocStudentsAction";
import createMentorLessonOptimisticAction from "../Actions/MentorLesson/CreateMentorLessonOptimisticAction";
import createMentorLessonSucceededAction
    from "../Actions/MentorLesson/CreateMentorLessonSucceededAction";
import deleteMentorLessonAction from "../Actions/MentorLesson/DeleteMentorLessonAction";
import setStudentsAction from "../Actions/Students/SetStudentsAction";
import renameProjectAction from "../Actions/Projects/RenameProjectAction";
import createStudentsGroupOptimisticAction from "../Actions/StudentGroups/CreateStudentsGroupOptimisticAction";
import deleteStudentsGroupAction from "../Actions/StudentGroups/DeleteStudentsGroupAction";
import createStudentsGroupSucceededAction
    from "../Actions/StudentGroups/CreateStudentsGroupSucceededAction";
import editStudentsGroupAction from "../Actions/StudentGroups/EditStudentsGroupAction";
import overrideMentorLessonAction from "../Actions/MentorLesson/overrideMentorLessonAction";
import editMentorLessonAction from "../Actions/MentorLesson/editMentorLessonAction";
import createStudentsGroupFailedAction from "../Actions/StudentGroups/CreateStudentsGroupFailedAction";
import updateStudentsGroupBasedOnReturnType from "../Actions/StudentGroups/UpdateStudentsGroupBasedOnReturnType";
import deleteProjectAction from "../Actions/Projects/DeleteProjectAction";
import setProjectArchivedAction from "../Actions/Projects/SetProjectArchivedAction";

function mallocReducer(state: MallocState, action: MallocAction): MallocState {

    switch (action.type) {
        case "INIT_PROJECTS":
            return initProjectsAction(state, action.payload);
        case "INIT_PROJECT":
            return initProjectAction(state, action.payload);
        case "RENAME_PROJECT":
            return renameProjectAction(state, action.payload);
        case "SET_ARCHIVED_STATUS":
            return setProjectArchivedAction(state, action.payload);
        case "DELETE_PROJECT":
            return deleteProjectAction(state, action.payload);
        case "CREATE_MENTOR_LESSON_OPTIMISTIC":
            return createMentorLessonOptimisticAction(state, action.payload);
        case "CREATE_MENTOR_LESSON_SUCCEEDED":
            return createMentorLessonSucceededAction(state, action.payload);
        case "CREATE_MENTOR_LESSON_FAILED":
            return deleteMentorLessonAction(state, action.payload);
        case "OVERRIDE_MENTOR_LESSON":
            return overrideMentorLessonAction(state, action.payload);
        case "EDIT_MENTOR_LESSON":
            return editMentorLessonAction(state, action.payload);
        case "DELETE_MENTOR_LESSON":
            return deleteMentorLessonAction(state, action.payload);
        case "SET_STUDENTS":
            return setStudentsAction(state, action.payload);
        case "ALLOC_STUDENTS":
            return allocStudentsAction(state, action.payload);
        case "CREATE_STUDENTS_GROUP_OPTIMISTIC":
            return createStudentsGroupOptimisticAction(state, action.payload);
        case "CREATE_STUDENTS_GROUP_SUCCEEDED":
            return createStudentsGroupSucceededAction(state, action.payload);
        case "CREATE_STUDENTS_GROUP_FAILED":
            return createStudentsGroupFailedAction(state, action.payload);
        case "UPDATE_STUDENTS_GROUP_BASED_ON_RETURN_TYPE":
            return updateStudentsGroupBasedOnReturnType(state, action.payload);
        case "DELETE_STUDENTS_GROUP":
            return deleteStudentsGroupAction(state, action.payload);
        case "EDIT_STUDENTS_GROUP":
            return editStudentsGroupAction(state, action.payload);
    }

}

export default mallocReducer;