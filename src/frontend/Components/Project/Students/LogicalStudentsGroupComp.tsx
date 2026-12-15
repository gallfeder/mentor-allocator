import {AllocationUnit, MentorLessonId, ProjectId, Student, StudentId} from "../../../../shared/types";
import {MallocState, StateProject} from "../../../Contexts/Malloc/States/MallocState";
import {useMallocState} from "../../../Contexts/Malloc/States/Hooks";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";
import {useParams} from "react-router-dom";
import StudentsCardComp from "./StudentsCardComp";
import {useDraggable} from "@dnd-kit/react";
import {useMemo} from "react";

interface Props {
    allocationUnit: AllocationUnit;
    filterMentorLessonId?: MentorLessonId;
    gradeFilter?: string;
}

const LogicalStudentsGroupComp = (props: Props) => {

    const { projectId } = useParams();
    const getTranslated: GetTranslatedSignature = useTranslation();

    const mallocState: MallocState = useMallocState();
    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);

    const filteredStudents: Student[] = useMemo((): Student[] => {
        if (stateProject) {
            return props.allocationUnit.studentIDs.filter((studentId: StudentId) => {
                const student: Student | undefined = stateProject.students.get(studentId);
                if (!student) {
                    return false;
                }

                const fulfillsMentorLessonFilter: boolean = props.filterMentorLessonId === undefined || student.mentorLessonId === props.filterMentorLessonId;
                const fulfillsGradeFilter: boolean = props.gradeFilter === undefined || student.grade === props.gradeFilter;
                return fulfillsMentorLessonFilter && fulfillsGradeFilter;
            }).map((studentId: StudentId) => {
                return stateProject.students.get(studentId)!;
            });
        } else {
            return [];
        }
    }, [props.allocationUnit.studentIDs, props.filterMentorLessonId, props.gradeFilter, stateProject]);

    const { ref: draggableRef } = useDraggable({
        id: `${props.allocationUnit.id}+${props.filterMentorLessonId}+${props.gradeFilter}`,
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