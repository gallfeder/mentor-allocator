import {MallocState} from "./MallocState";
import {MallocAction} from "../../Contexts/Malloc/Actions/MallocAction";
import initProjectsAction from "../../Contexts/Malloc/Actions/Projects/InitProjectsAction";
import initProjectAction from "../../Contexts/Malloc/Actions/Projects/InitProjectAction";
import allocStudentsAction from "../../Contexts/Malloc/Actions/MentorLesson/AllocStudentsAction";
import createMentorLessonOptimisticAction from "../../Contexts/Malloc/Actions/MentorLesson/CreateMentorLessonOptimisticAction";
import createMentorLessonSucceededAction
    from "../../Contexts/Malloc/Actions/MentorLesson/CreateMentorLessonSucceededAction";
import deleteMentorLessonAction from "../../Contexts/Malloc/Actions/MentorLesson/DeleteMentorLessonAction";
import setStudentsAction from "../../Contexts/Malloc/Actions/Students/SetStudentsAction";
import renameProjectAction from "../../Contexts/Malloc/Actions/Projects/RenameProjectAction";
import createStudentsGroupOptimisticAction from "../../Contexts/Malloc/Actions/StudentGroups/CreateStudentsGroupOptimisticAction";
import deleteStudentsGroupAction from "../../Contexts/Malloc/Actions/StudentGroups/DeleteStudentsGroupAction";
import createStudentsGroupSucceededAction
    from "../../Contexts/Malloc/Actions/StudentGroups/CreateStudentsGroupSucceededAction";
import setStudentsInStudentsGroup from "../../Contexts/Malloc/Actions/StudentGroups/SetStudentsInStudentsGroup";

function mallocReducer(state: MallocState, action: MallocAction): MallocState {

    switch (action.type) {
        case "INIT_PROJECTS":
            return initProjectsAction(state, action.payload);
        case "INIT_PROJECT":
            return initProjectAction(state, action.payload);
        case "RENAME_PROJECT":
            return renameProjectAction(state, action.payload);
        case "CREATE_MENTOR_LESSON_OPTIMISTIC":
            return createMentorLessonOptimisticAction(state, action.payload);
        case "CREATE_MENTOR_LESSON_SUCCEEDED":
            return createMentorLessonSucceededAction(state, action.payload);
        case "CREATE_MENTOR_LESSON_FAILED":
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
            return deleteStudentsGroupAction(state, action.payload);
        case "DELETE_STUDENTS_GROUP":
            return deleteStudentsGroupAction(state, action.payload);
        case "SET_STUDENTS_IN_STUDENTS_GROUP":
            return setStudentsInStudentsGroup(state, action.payload);
    }

}

export default mallocReducer;