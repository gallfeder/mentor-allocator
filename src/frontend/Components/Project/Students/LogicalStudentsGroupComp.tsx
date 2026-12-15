import {AllocationUnit, MentorLessonId, ProjectId, Student, StudentId} from "../../../../shared/types";
import {MallocState, StateProject} from "../../../Contexts/Malloc/States/MallocState";
import {useMallocState} from "../../../Contexts/Malloc/States/Hooks";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";
import {useParams} from "react-router-dom";
import StudentsCardComp from "./StudentsCardComp";
import {useDraggable} from "@dnd-kit/react";

interface Props {
    allocationUnit: AllocationUnit;
    filterMentorLessonId?: MentorLessonId;
}

const LogicalStudentsGroupComp = (props: Props) => {

    const { projectId } = useParams();
    const getTranslated: GetTranslatedSignature = useTranslation();

    const mallocState: MallocState = useMallocState();
    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);

    let filteredStudents: Student[] = [];
    if (stateProject) {
        filteredStudents = props.allocationUnit.studentIDs.filter((studentId: StudentId) => {
            const student: Student | undefined = stateProject.students.get(studentId);
            if (!student) {
                return false;
            }

            if (props.filterMentorLessonId === undefined) {
                return true;
            }
            return student.mentorLessonId === props.filterMentorLessonId;
        }).map((studentId: StudentId) => {
            return stateProject.students.get(studentId)!;
        });
    }

    const { ref: draggableRef } = useDraggable({
        id: props.allocationUnit.id,
        type: "student-card",
        data: {
            studentIds: filteredStudents.map((student: Student) => student.id),
            compatibleTeacherIds: props.allocationUnit.compatibleTeacherIDs,
            fromMentorLessonId: props.filterMentorLessonId!
        },
        disabled: props.filterMentorLessonId === undefined || filteredStudents.length <= 0
    });

    if (filteredStudents.length === 0) {
        return null;
    }

    return (
        <div ref={draggableRef} className="logical-students-group">
            { filteredStudents.length > 1 && <p>{getTranslated("student_groups.logical_group")}</p> }

            <div className="students-container">
                {filteredStudents.map((student: Student) => {
                    return <StudentsCardComp key={student.id} student={student}/>
                })}
            </div>
        </div>
    )

}

export default LogicalStudentsGroupComp;