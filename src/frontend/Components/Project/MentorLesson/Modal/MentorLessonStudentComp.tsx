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

const MentorLessonStudentComp = ({ student, selectedStudentIds, setSelectedStudentIds }: SelectorProps) => {

    const { projectId } = useParams();
    const mallocState: MallocState = useMallocState();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    const mentorLesson: MentorLesson | undefined = stateProject?.mentorLessons.get(student.mentorLessonId);
    const mentorTeacher: Teacher | undefined = stateProject?.teachers.get(mentorLesson?.teacherId ?? -1);

    const isSelected: boolean = selectedStudentIds.includes(student.id);

    function toggleSelection() {
        setSelectedStudentIds((previous: StudentId[]) => {
            return previous.includes(student.id) ? previous.filter((id: StudentId) => id !== student.id) : [...previous, student.id]
        });
    }

    return (
        <div className="mentor-lesson-selectable-student selectable-student">
            <input type="checkbox" checked={isSelected} onChange={toggleSelection}/>

            <div onClick={toggleSelection} className="student-information">
                { mentorTeacher ? <p className="tag">{mentorTeacher.shorthand}</p> : <p/> }
                <p>{student.surname}, {student.name}</p>
            </div>
        </div>
    )

}

export default MentorLessonStudentComp;