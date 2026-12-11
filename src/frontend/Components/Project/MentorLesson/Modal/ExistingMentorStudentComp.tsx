import {Student, StudentId} from "../../../../../shared/types";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import trashcanIcon from "../../../../public/trashcan.svg";

interface Props {
    student: Student;
    onStudentRemove: (studentId: StudentId) => void;
}

const ExistingMentorStudentComp = (props: Props) => {

    return (
        <div className="student-card">
            <p>{props.student.surname}, {props.student.name}</p>
            <img onClick={() => props.onStudentRemove(props.student.id)} src={trashcanIcon} alt="Delete" className="icon clickable"/>
        </div>
    )

}

export default ExistingMentorStudentComp;