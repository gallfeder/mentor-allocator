import Modal from "../../Modal/Modal";
import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";
import {MallocState, StateProject} from "../../../../Contexts/Malloc/States/MallocState";
import {useMallocState} from "../../../../Contexts/Malloc/States/Hooks";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import searchIcon from "../../../../public/search-icon.svg";
import "../../../Project/Settings/Tabs/StudentGroups/StudentGroups.css"
import {useParams} from "react-router-dom";
import {ProjectId, Student, StudentId} from "../../../../../shared/types";
import StudentSelectorComp from "./StudentSelectorComp";
import {Dispatch, FunctionComponent, SetStateAction, useState} from "react";
import "./StudentSelector.css"

export interface SelectorProps {
    student: Student;
    selectedStudentIds: StudentId[];
    setSelectedStudentIds: Dispatch<SetStateAction<StudentId[]>>;
}

interface Props {
    onAllocate: (newStudents: StudentId[]) => void;
    onClosed: () => void;
    selectedStudentIds: StudentId[];
    headerText: string;
    allocateText: string;
    shouldDisplayStudentCallback?: (student: Student) => boolean;
    studentSelectorComp?: FunctionComponent<SelectorProps>
}

const StudentsSelectorComp = (props: Props) => {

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
                   <h2>{props.headerText}</h2>
               }
               footer={
                   <>
                       <button onClick={onAllocate} className="button primary">{props.allocateText}</button>
                       <button onClick={() => props.onClosed()} className="button normal">{getTranslated("actions.cancel")}</button>
                   </>
               }
        >
            <div className="student-selector-body">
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

                            if (props.shouldDisplayStudentCallback && !props.shouldDisplayStudentCallback(student)) {
                                return null;
                            }

                            if (props.studentSelectorComp) {
                                return <props.studentSelectorComp key={i} selectedStudentIds={selectedStudentIds}
                                                                  setSelectedStudentIds={setSelectedStudentIds} student={student}/>
                            }

                            return <StudentSelectorComp key={i} selectedStudentIds={selectedStudentIds}
                                                        setSelectedStudentIds={setSelectedStudentIds} student={student}/>
                    })}
                </div>
            </div>
        </Modal>
    )

}

export default StudentsSelectorComp;