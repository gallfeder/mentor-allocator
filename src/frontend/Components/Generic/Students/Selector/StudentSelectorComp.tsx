import {StudentId} from "../../../../../shared/types";
import {SelectorProps} from "./StudentsSelectorComp";

const StudentSelectorComp = ({ student, selectedStudentIds, setSelectedStudentIds }: SelectorProps) => {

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

export default StudentSelectorComp;