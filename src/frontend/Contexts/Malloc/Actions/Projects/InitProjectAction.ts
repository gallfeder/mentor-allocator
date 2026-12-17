import {MallocState, StateProject} from "../../States/MallocState";
import {
    Course,
    MentorLesson,
    ProjectId,
    Student,
    StudentGroup,
    Teacher,
} from "../../../../../shared/types";
import {InitProjectPayload} from "../MallocAction";

const initProjectAction = (state: MallocState, { project }: InitProjectPayload): MallocState => {

    const newProjects: Map<ProjectId, StateProject> = state.projects;

    newProjects.set(project.id, {
        id: project.id,
        name: project.name,
        lastEdit: project.lastEdit,
        dataVersion: project.dataVersion,
        studentGroups: new Map(project.studentGroups.map((studentGroup: StudentGroup) => [studentGroup.id, studentGroup])),
        students: new Map(project.students.map((student: Student) => [student.id, student])),
        courses: new Map(project.courses.map((course: Course) => [course.id, course])),
        teachers: new Map(project.teachers.map((teacher: Teacher) => [teacher.id, teacher])),
        mentorLessons: new Map(project.mentorLessons.map((mentorLesson: MentorLesson) => [mentorLesson.id, mentorLesson])),
        isArchived: project.archived
    });

    return {
        ...state,
        projects: newProjects
    }

}

export default initProjectAction;