import {ProjectId, StudentGroup} from "../../../../../../shared/types";
import deleteIcon from "../../../../../public/trashcan.svg";
import {useMallocDispatch} from "../../../../../Models/States/Hooks";
import {useParams} from "react-router-dom";
import {useState} from "react";

interface Props {
    studentGroup: StudentGroup;
}

const StudentGroupComp = (props: Props) => {

    const { projectId } = useParams();
    const mallocDispatch = useMallocDispatch();

    const [isDeleting, setIsDeleting] = useState<boolean>(false);

    function deleteStudentGroups() {
        setIsDeleting(true);

        window.electronAPI.deleteStudentGroup(projectId as ProjectId, props.studentGroup.id)
            .then((r: boolean) => {
                if (r) {
                    mallocDispatch!({ type: "DELETE_STUDENTS_GROUP", payload: {
                            projectId: projectId as ProjectId,
                            studentGroupId: props.studentGroup.id
                        } })
                }
                setIsDeleting(false);
            });
    }

    return (
        <div className={`settings-student-group${isDeleting ? "blocked " : ""}`}>
            <div className="student-group-header">
                <h3>Student group {props.studentGroup.id}</h3>
                <img src={deleteIcon} alt="Delete" onClick={deleteStudentGroups} className="icon clickable"/>
            </div>

            <button className="button normal">Add student</button>
        </div>
    )

}

export default StudentGroupComp;