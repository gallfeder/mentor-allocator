import {Student, StudentId} from "../../../../../../shared/types";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import removeIcon from "../../../../../public/remove-icon.svg";

interface Props {
    student: Student;
    deleteStudent: (studentId: StudentId) => void;
}

const StudentGroupStudentComp = (props: Props) => {

    return (
        <div className="student-group-student">
            <div className="student-information">
                <p className="tag small">{props.student.grade}</p>
                <p>{props.student.surname}, {props.student.name}</p>
            </div>
            <img onClick={() => props.deleteStudent(props.student.id)} src={removeIcon} alt="Delete" className="icon clickable"/>
        </div>
    )

}

export default StudentGroupStudentComp;