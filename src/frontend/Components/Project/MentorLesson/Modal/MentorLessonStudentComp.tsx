import {MentorLesson, ProjectId, Student, StudentId, Teacher} from "../../../../../shared/types";
import {Dispatch, SetStateAction} from "react";
import {MallocState, StateProject} from "../../../../Contexts/Malloc/States/MallocState";
import {useMallocState} from "../../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";

export interface SelectorProps {
    student: Student;
    selectedStudentIds: StudentId[];
    setSelectedStudentIds: Dispatch<SetStateAction<StudentId[]>>;
}

const MentorLessonStudentComp = (props: SelectorProps) => {

    const { projectId } = useParams();
    const mallocState: MallocState = useMallocState();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    const mentorLesson: MentorLesson | undefined = stateProject?.mentorLessons.get(props.student.mentorLessonId);
    const mentorTeacher: Teacher | undefined = stateProject?.teachers.get(mentorLesson?.teacherId ?? -1);

    const mentorLessonStudentsCount: number = Array.from(stateProject?.students.values() ?? []).reduce((count: number, student: Student) => {
        return count + Number(student.mentorLessonId === props.student.mentorLessonId);
    }, 0);

    const isSelected: boolean = props.selectedStudentIds.includes(props.student.id);

    function toggleSelection() {
        props.setSelectedStudentIds((previous: StudentId[]) => {
            return previous.includes(props.student.id) ? previous.filter((id: StudentId) => id !== props.student.id) : [...previous, props.student.id]
        });
    }

    return (
        <div className="mentor-lesson-selectable-student selectable-student">
            <input type="checkbox" checked={isSelected} onChange={toggleSelection}/>

            <div onClick={toggleSelection} className="student-information">
                { mentorTeacher ? <p className="tag">{mentorTeacher.shorthand} ⦁ {mentorLessonStudentsCount}</p> : <p/> }
                <p>{props.student.surname}, {props.student.name}</p>
            </div>
        </div>
    )

}

export default MentorLessonStudentComp;