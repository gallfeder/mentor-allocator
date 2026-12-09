import Modal from "../../../../Generic/Modal/Modal";
import {GetTranslatedSignature} from "../../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../../Contexts/Language/Hooks";
import {MallocState, StateProject} from "../../../../../Models/States/MallocState";
import {useMallocState} from "../../../../../Models/States/Hooks";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import searchIcon from "../../../../../public/search-icon.svg";
import "./StudentGroups.css"
import {useParams} from "react-router-dom";
import {ProjectId, Student, StudentId} from "../../../../../../shared/types";
import StudentGroupSelectorStudentComp from "./StudentGroupSelectorStudentComp";
import {useState} from "react";

interface Props {
    onAllocate: (newStudents: StudentId[]) => void;
    onClosed: () => void;
    selectedStudentIds: StudentId[];
    type: "create" | "allocate";
}

const StudentGroupStudentsSelectorComp = (props: Props) => {

    const { projectId } = useParams();
    const getTranslated: GetTranslatedSignature = useTranslation();

    const mallocState: MallocState = useMallocState();

    const [selectedStudentIds, setSelectedStudentIds] = useState<StudentId[]>(props.selectedStudentIds);
    const [studentNameFilter, setStudentNameFilter] = useState<string>("");

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    if (!stateProject) {
        props.onClosed();
        return null;
    }

    function onAllocate() {
        props.onAllocate(selectedStudentIds);
    }

    return (
        <Modal onClosed={props.onClosed} modalSize="modal-medium"
               header={
                   <h2>{props.type === "create" ? getTranslated("student_groups.create") : getTranslated("student_groups.edit_students")}</h2>
               }
               footer={
                   <>
                       <button onClick={onAllocate} className="button primary">{props.type === "create" ? getTranslated("student_groups.create") : getTranslated("student_groups.edit_students")}</button>
                       <button onClick={() => props.onClosed()} className="button normal">{getTranslated("actions.cancel")}</button>
                   </>
               }
        >
            <div className="student-groups-student-selector-body">
                <div className="search-bar">
                    <input onChange={(e) => setStudentNameFilter(e.target.value)} value={studentNameFilter}
                           placeholder={getTranslated("students.name")} type="text"/>
                    <img src={searchIcon} alt="" className="icon"/>
                </div>

                <hr className="line"/>

                <div className="selectable-students scroller">
                    {Array.from(stateProject.students.values())
                        .sort((a: Student, b: Student) => a.surname.localeCompare(b.surname))
                        .map((student: Student, i)=> {
                            if (!(student.name + student.surname).toLowerCase().includes(studentNameFilter.replace(" ", "").toLowerCase())) {
                                return null;
                            }

                            return <StudentGroupSelectorStudentComp key={i} selectedStudentIds={selectedStudentIds}
                                                                    setSelectedStudentIds={setSelectedStudentIds} student={student}/>
                    })}
                </div>
            </div>
        </Modal>
    )

}

export default StudentGroupStudentsSelectorComp;