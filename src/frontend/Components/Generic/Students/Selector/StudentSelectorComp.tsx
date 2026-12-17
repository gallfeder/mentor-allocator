import {ProjectId, Student, StudentId} from "../../../../../shared/types";
import {SelectorProps} from "./StudentsSelectorComp";
import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";
import {MallocState, StateProject} from "../../../../Contexts/Malloc/States/MallocState";
import {useMallocState} from "../../../../Contexts/Malloc/States/Hooks";
import {isInValidMentorLesson} from "../../../../Helpers/studentsHelpers";
import {useParams} from "react-router-dom";

const StudentSelectorComp = (props: SelectorProps) => {

    const { projectId } = useParams();
    const getTranslated: GetTranslatedSignature = useTranslation();

    const mallocState: MallocState = useMallocState();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);

    const isSelected: boolean = props.filteredStudents.every((student: Student) => props.selectedStudentIds.includes(student.id));

    function toggleSelection() {
        if (isSelected) {
            props.setSelectedStudentIds((selectedStudentIds: StudentId[]) => {
                return selectedStudentIds.filter((studentId: StudentId) => !props.filteredStudents.some((student: Student) => student.id === studentId));
            })
        } else {
            props.setSelectedStudentIds((selectedStudentIds: StudentId[]) => {
                return Array.from(new Set<StudentId>([...selectedStudentIds, ...props.filteredStudents.map((student: Student) => student.id)]));
            })
        }
    }

    return (
        <div onClick={toggleSelection} className="logical-students-group">
            { props.filteredStudents.length > 1 && (
                <div className="logical-students-group-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <input type="checkbox" checked={isSelected} onChange={toggleSelection}/>

                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            { props.getAdditionalStudentTags && (
                                <div style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
                                    {props.getAdditionalStudentTags(props.filteredStudents).map((tag: string) => <p className="tag small">{tag}</p> )}
                                </div>
                            ) }

                            <p>{getTranslated("student_groups.logical_group")}</p>
                        </div>
                    </div>
                </div>
            ) }

            <div className="students-container">
                {props.filteredStudents.map((student: Student) => {
                    const isInValidMentorLessonCached: boolean = !props.displayWhetherInIllegalMentorLesson ? true :
                        (stateProject ? isInValidMentorLesson(stateProject, student) : false);

                    return (
                        <div key={student.id} className={`student-card${isInValidMentorLessonCached ? " valid" : " invalid"}`}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                { props.filteredStudents.length === 1 && <input type="checkbox" checked={isSelected} onChange={toggleSelection}/> }

                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                    { props.filteredStudents.length === 1 && props.getAdditionalStudentTags && (
                                        <div style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
                                            {props.getAdditionalStudentTags([student]).map((tag: string) => <p className="tag small">{tag}</p> )}
                                        </div>
                                    ) }

                                    <p>{student.surname}, {student.name}</p>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )

}

export default StudentSelectorComp;