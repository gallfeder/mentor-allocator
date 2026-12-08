import {ProjectId, Student, StudentId} from "../../../../../../shared/types";
import {MallocState} from "../../../../../Models/States/MallocState";
import {useMallocState} from "../../../../../Models/States/Hooks";
import {useParams} from "react-router-dom";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import deleteIcon from "../../../../../public/trashcan.svg";

interface Props {
    studentId: StudentId;
    deleteStudent: (studentId: StudentId) => void;
}

const StudentGroupStudentComp = (props: Props) => {

    const { projectId } = useParams();
    const mallocState: MallocState = useMallocState();

    const student: Student | undefined = mallocState.projects.get(projectId as ProjectId)?.students.get(props.studentId);
    if (!student) {
        return null;
    }

    return (
        <div className="student-group-student">
            <p>{student.name}, {student.surname}</p>
            <img onClick={() => props.deleteStudent(props.studentId)} src={deleteIcon} alt="Delete" className="icon clickable"/>
        </div>
    )

}

export default StudentGroupStudentComp;