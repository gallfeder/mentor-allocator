import {
    Course,
    CourseID,
    Day,
    MentorLesson,
    MentorLessonID,
    Project,
    ProjectID,
    ProjectOverview,
    Student, StudentGroup, StudentGroupID, StudentGroupReturnType,
    StudentID,
    Teacher,
    TeacherID
} from "../shared/types";
import {ImportSettings} from "../shared/import";
import {ExportSettings} from "../shared/export";


declare global {
    interface Window {
        electronAPI: {
            getProjects: () => Promise<ProjectOverview[]>,

            getProject: (projectID: ProjectID) => Promise<Project | undefined>,
            getStudents: (projectID: ProjectID) => Promise<Student[]>,
            getTeachers: (projectID: ProjectID) => Promise<Teacher[]>,
            getCourses: (projectID: ProjectID) => Promise<Course[]>,
            getMentorLessons: (projectID: ProjectID) => Promise<MentorLesson[]>,
            getStudentGroups: (projectID: ProjectID) => Promise<StudentGroup[]>,

            createProject: (name: string, importSettings?: ImportSettings) => Promise<ProjectID | undefined>,
            createCourse: (projectID: ProjectID, teacherID: TeacherID, grade: string, name: string) => Promise<CourseID | undefined>,
            createMentorLesson: (projectID: ProjectID, day: Day, lesson: number, teacherID: TeacherID, grade: string, initiallyAllocatedStudentIDs?: StudentID[]) => Promise<MentorLessonID | undefined>,
            createStudent: (projectID: ProjectID, name: string, surname: string, grade: string) => Promise<StudentID | undefined>,
            createTeacher: (projectID: ProjectID, surname: string, name?: string, shorthand?: string) => Promise<TeacherID | undefined>,
            createStudentGroup: (projectID: ProjectID, studentIDs?: StudentID[], unallocateAllInsteadOfRejectOnConflict?: boolean) => Promise<StudentGroupReturnType | undefined>,

            editProjectName: (projectID: ProjectID, name: string) => Promise<boolean>,
            editStudent: (projectID: ProjectID, studentID: StudentID, name?: string, surname?: string, grade?: string) => Promise<Student | undefined>,
            editTeacher: (projectID: ProjectID, teacherID: TeacherID, surname?: string, name?: string, shorthand?: string) => Promise<Teacher | undefined>,
            editMentorLesson: (projectID: ProjectID, mentorLessonID: MentorLessonID, day?: Day, lesson?: number, teacher?: TeacherID, grade?: string) => Promise<MentorLesson | undefined>,
            editCourse: (projectID: ProjectID, courseID: CourseID, teacher?: TeacherID, grade?: string, name?: string) => Promise<Course | undefined>,
            editStudentGroup: (projectID: ProjectID, studentGroupID: StudentGroupID, addStudentIDs?: StudentID[], removeStudentIDs?: StudentID[], unallocateInsteadOfRejectOnAddConflict?: boolean) => Promise<StudentGroupReturnType | undefined>,

            allocateStudents: (projectID: ProjectID, lessonID: MentorLessonID, studentIDs: StudentID | StudentID[]) => Promise<boolean>,
            automaticallyAllocateStudents: (projectID: ProjectID) => Promise<Student[] | undefined>,
            getFilePathFromUser: (title?: string) => Promise<string | undefined>,
            getDirectoryPathFromUser: (title?: string) => Promise<string | undefined>,
            isUsablePath: (path: string) => Promise<boolean>,

            deleteProject: (projectID: ProjectID) => Promise<boolean>,
            deleteStudent: (projectID: ProjectID, studentID: StudentID) => Promise<boolean>,
            deleteTeacher: (projectID: ProjectID, teacherID: TeacherID) => Promise<boolean>,
            deleteCourse: (projectID: ProjectID, courseID: CourseID) => Promise<boolean>,
            deleteMentorLesson: (projectID: ProjectID, mentorLessonID: MentorLessonID) => Promise<boolean>,
            deleteStudentGroup: (projectID: ProjectID, studentGroupID: StudentGroupID) => Promise<boolean>,

            exportProject: (projectID: ProjectID, settings: ExportSettings) => Promise<boolean>,
            changeProjectArchiveStatus: (projectID: ProjectID, shouldBeArchived: boolean) => Promise<boolean>,
        },

        theme: {
            toggleTheme: () => Promise<boolean>
        }
    }
}
