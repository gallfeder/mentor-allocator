import {Student, StudentId} from "../../../../../../shared/types";
import {Dispatch, SetStateAction} from "react";

interface Props {
    student: Student;
    selectedStudentIds: StudentId[];
    setSelectedStudentIds: Dispatch<SetStateAction<StudentId[]>>;
}

const StudentGroupSelectorStudentComp = (props: Props) => {

    function onCheckedStateChanged(e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) {
        if (e.target.checked) {
            props.setSelectedStudentIds((previous: StudentId[]) => {
                return [...previous, props.student.id];
            });
        } else {
            props.setSelectedStudentIds((previous: StudentId[]) => {
                return previous.filter((studentId: StudentId) => studentId !== props.student.id);
            });
        }
    }

    return (
        <div className="selectable-student">
            <input type="checkbox" onChange={onCheckedStateChanged} checked={props.selectedStudentIds.includes(props.student.id)}/>
            <p>{props.student.name}, {props.student.surname}</p>
        </div>
    )

}

export default StudentGroupSelectorStudentComp;