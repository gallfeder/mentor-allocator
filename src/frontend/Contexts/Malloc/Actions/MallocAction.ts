import {
    Day, MentorLesson,
    MentorLessonId,
    Project,
    ProjectId,
    ProjectOverview,
    Student, StudentGroupId, StudentGroupReturnType,
    StudentId, TeacherID,
    TeacherId
} from "../../../../shared/types";

export interface InitProjectsPayload {
    projectOverview: ProjectOverview
}

export interface InitProjectPayload {
    project: Project;
}

export interface RenameProjectPayload {
    projectId: ProjectId;
    name: string;
}

export interface ProjectArchiveStatusPayload {
    projectId: ProjectId;
    archived: boolean;
}

export interface DeleteProjectPayload {
    projectId: ProjectId;
}

export interface AllocStudentsPayload {
    projectId: ProjectId,
    mentorLessonId: MentorLessonId,
    studentIds: StudentId[]
}

export interface CreateMentorLessonOptimisticPayload {
    projectId: ProjectId,
    predictedMentorLessonId: MentorLessonId,
    studentIds: StudentId[],
    teacherId: TeacherId,
    day: Day,
    lesson: number,
    grade: string
}

export interface CreateMentorLessonSucceededPayload {
    projectId: ProjectId,
    predictedMentorLessonId: MentorLessonId,
    newMentorLessonId: MentorLessonId,
}

export interface SetStudentsPayload {
    projectId: ProjectId,
    students: Student[]
}

export interface OverrideMentorLessonPayload {
    projectId: ProjectId,
    mentorLessonId: MentorLessonId,
    mentorLesson: MentorLesson
}

export interface EditMentorLessonPayload {
    projectId: ProjectId,
    mentorLessonId: MentorLessonId,
    day?: Day;
    lesson?: number;
    teacherId?: TeacherID;
}

export interface DeleteMentorLessonPayload {
    projectId: ProjectId,
    mentorLessonId: MentorLessonId
}

export interface CreateStudentsGroupOptimisticPayload {
    projectId: ProjectId,
    studentIds: StudentId[],
    predictedStudentGroupsId: StudentGroupId
}

export interface CreateStudentsGroupSucceededPayload {
    projectId: ProjectId,
    predictedStudentGroupsId: StudentGroupId,
    createStudentsGroupResult: StudentGroupReturnType
}

export interface CreateStudentsGroupFailedPayload {
    projectId: ProjectId,
    studentGroupId: StudentGroupId,
    previousMentorStudentRelation: Map<MentorLessonId, StudentId[]>
}

export interface UpdateStudentsGroupBasedOnReturnType {
    projectId: ProjectId,
    studentGroupId: StudentGroupId,
    studentGroupReturnType: StudentGroupReturnType
}

export interface DeleteStudentsGroupPayload {
    projectId: ProjectId,
    studentGroupId: StudentGroupId
}

export interface EditStudentsGroupPayload {
    projectId: ProjectId,
    studentGroupId: StudentGroupId,
    addStudentIds: StudentId[],
    removeStudentIds: StudentId[]
}

export type MallocAction =
    { type: "INIT_PROJECTS", payload: InitProjectsPayload[] } |
    { type: "INIT_PROJECT", payload: InitProjectPayload } |
    { type: "RENAME_PROJECT", payload: RenameProjectPayload } |
    { type: "SET_ARCHIVED_STATUS", payload: ProjectArchiveStatusPayload } |
    { type: "DELETE_PROJECT", payload: DeleteProjectPayload } |

    { type: "CREATE_MENTOR_LESSON_OPTIMISTIC", payload: CreateMentorLessonOptimisticPayload } |
    { type: "CREATE_MENTOR_LESSON_SUCCEEDED", payload: CreateMentorLessonSucceededPayload } |
    { type: "CREATE_MENTOR_LESSON_FAILED", payload: DeleteMentorLessonPayload } |
    { type: "OVERRIDE_MENTOR_LESSON", payload: OverrideMentorLessonPayload } |
    { type: "EDIT_MENTOR_LESSON", payload: EditMentorLessonPayload } |
    { type: "DELETE_MENTOR_LESSON", payload: DeleteMentorLessonPayload } |

    { type: "SET_STUDENTS", payload: SetStudentsPayload } |

    { type: "ALLOC_STUDENTS", payload: AllocStudentsPayload } |

    { type: "CREATE_STUDENTS_GROUP_OPTIMISTIC", payload: CreateStudentsGroupOptimisticPayload } |
    { type: "CREATE_STUDENTS_GROUP_SUCCEEDED", payload: CreateStudentsGroupSucceededPayload } |
    { type: "CREATE_STUDENTS_GROUP_FAILED", payload: CreateStudentsGroupFailedPayload } |
    { type: "UPDATE_STUDENTS_GROUP_BASED_ON_RETURN_TYPE", payload: UpdateStudentsGroupBasedOnReturnType } |
    { type: "DELETE_STUDENTS_GROUP", payload: DeleteStudentsGroupPayload } |
    { type: "EDIT_STUDENTS_GROUP", payload: EditStudentsGroupPayload }
