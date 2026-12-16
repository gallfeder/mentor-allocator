import {AllocationUnit, MentorLessonId, Student} from "../../../../shared/types";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";
import StudentsCardComp from "./StudentsCardComp";
import {useDraggable} from "@dnd-kit/react";

interface Props {
    allocationUnit: AllocationUnit;
    filteredStudents: Student[];
    displayingMentorLessonId: MentorLessonId | undefined;
}

const LogicalStudentsGroupComp = (props: Props) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    const { ref: draggableRef } = useDraggable({
        id: `${props.allocationUnit.id}`,
        type: "student-card",
        data: {
            studentIds: props.filteredStudents.map((student: Student) => student.id),
            compatibleTeacherIds: props.allocationUnit.compatibleTeacherIDs,
            fromMentorLessonId: props.displayingMentorLessonId!
        },
        disabled: props.filteredStudents.length <= 0
    });

    return (
        <div ref={draggableRef} className="logical-students-group">
            { props.filteredStudents.length > 1 && <p>{getTranslated("student_groups.logical_group")}</p> }

            <div className="students-container">
                {props.filteredStudents.map((student: Student) => {
                    return <StudentsCardComp key={student.id} student={student}/>
                })}
            </div>
        </div>
    )

}

export default LogicalStudentsGroupComp;