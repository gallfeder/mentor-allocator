import {Student, StudentId} from "../../../../../../shared/types";
import {Dispatch, SetStateAction} from "react";

interface Props {
    student: Student;
    selectedStudentIds: StudentId[];
    setSelectedStudentIds: Dispatch<SetStateAction<StudentId[]>>;
}

const StudentGroupSelectorStudentComp = ({ student, selectedStudentIds, setSelectedStudentIds }: Props) => {

    const isSelected: boolean = selectedStudentIds.includes(student.id);

    function toggleSelection() {
        setSelectedStudentIds((previous: StudentId[]) => {
            return previous.includes(student.id) ? previous.filter((id: StudentId) => id !== student.id) : [...previous, student.id]
        });
    }

    return (
        <div className="selectable-student">
            <input type="checkbox" checked={isSelected} onChange={toggleSelection}/>

            <div onClick={toggleSelection} className="student-information">
                <p className="tag small">{student.grade}</p>
                <p>{student.surname}, {student.name}</p>
            </div>
        </div>
    );

}

export default StudentGroupSelectorStudentComp;