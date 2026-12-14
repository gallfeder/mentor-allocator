import {
    Day, MentorLesson,
    MentorLessonId,
    Project,
    ProjectId,
    ProjectOverview,
    Student, StudentGroupId,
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
    newMentorLessonGroupId: MentorLessonId
}

export interface DeleteStudentsGroupPayload {
    projectId: ProjectId,
    studentGroupId: StudentGroupId
}

export interface SetStudentsInStudentsGroupPayload {
    projectId: ProjectId,
    studentGroupId: StudentGroupId
    studentIds: StudentId[]
}

export type MallocAction =
    { type: "INIT_PROJECTS", payload: InitProjectsPayload[] } |
    { type: "INIT_PROJECT", payload: InitProjectPayload } |
    { type: "RENAME_PROJECT", payload: RenameProjectPayload } |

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
    { type: "CREATE_STUDENTS_GROUP_FAILED", payload: DeleteStudentsGroupPayload } |
    { type: "DELETE_STUDENTS_GROUP", payload: DeleteStudentsGroupPayload } |
    { type: "SET_STUDENTS_IN_STUDENTS_GROUP", payload: SetStudentsInStudentsGroupPayload }
