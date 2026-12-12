import {Day, MentorLesson, MentorLessonId, ProjectId, Student, StudentId, Teacher} from "../../../../shared/types";
import {MallocState, StateProject} from "../../../Contexts/Malloc/States/MallocState";
import {useMallocDispatch, useMallocState} from "../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";
import {getTeacherName} from "../../../Helpers/teacherHelpers";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import trashcanIcon from "../../../public/trashcan.svg";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import editIcon from "../../../public/edit-icon.svg";
import {useState} from "react";
import ConfirmationModal from "../../Generic/Modal/ConfirmationModal";
import MentorLessonDataModalComp, {ApplyMentorLessonChangesPayload} from "./Modal/MentorLessonDataModalComp";

interface Props {
    mentorLesson: MentorLesson;
}

const MentorLessonHeaderComp = (props: Props) => {

    const { projectId, grade } = useParams();
    const getTranslated: GetTranslatedSignature = useTranslation();

    const mallocState: MallocState = useMallocState();
    const mallocDispatch = useMallocDispatch();

    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [isDeleting, setIsDeleting] = useState<boolean>(false);

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    if (!stateProject) {
        return null;
    }
    const teacher: Teacher | undefined = stateProject.teachers.get(props.mentorLesson.teacherId);

    const students: Student[] = Array.from(stateProject.students.values()).filter((student: Student) => {
        return student.mentorLessonId === props.mentorLesson.id && student.grade === grade;
    });

    function toDayText(day: Day): string {
        let value: string = "";
        if (day == Day.Monday) value = getTranslated("weekdays.monday").slice(0, 2).toUpperCase();
        else if (day == Day.Tuesday) value = getTranslated("weekdays.tuesday").slice(0, 2).toUpperCase();
        else if (day == Day.Wednesday) value = getTranslated("weekdays.wednesday").slice(0, 2).toUpperCase();
        else if (day == Day.Thursday) value = getTranslated("weekdays.thursday").slice(0, 2).toUpperCase();
        else if (day == Day.Friday) value = getTranslated("weekdays.friday").slice(0, 2).toUpperCase();
        else if (day == Day.Saturday) value = getTranslated("weekdays.saturday").slice(0, 2).toUpperCase();
        else if (day == Day.Sunday) value = getTranslated("weekdays.sunday").slice(0, 2).toUpperCase();
        return value;
    }

    function deleteMentorLesson() {
        window.electronAPI.deleteMentorLesson(projectId as ProjectId, props.mentorLesson.id)
            .then((r: boolean) => {
                if (r) {
                    mallocDispatch!({ type: "DELETE_MENTOR_LESSON", payload: { projectId: projectId as ProjectId, mentorLessonId: props.mentorLesson.id } });
                    setIsDeleting(false);
                }
            });
    }

    async function onApplyMentorLessonChanges(payload: ApplyMentorLessonChangesPayload) {
        if (!stateProject) {
            return;
        }

        const oldMentorLesson: MentorLesson | undefined = stateProject.mentorLessons.get(props.mentorLesson.id);
        if (!oldMentorLesson) {
            return;
        }
        const cachedOldMentorLesson = { ...oldMentorLesson };

        const oldStudents: Map<MentorLessonId, StudentId[]> = new Map();
        for (const studentId of payload.studentIds) {
            const student: Student | undefined = stateProject.students.get(studentId);
            if (!student) {
                continue;
            }

            const existingStudentIds: StudentId[] | undefined = oldStudents.get(student.mentorLessonId);
            oldStudents.set(student.mentorLessonId, [...(existingStudentIds ?? []), student.id]);
        }

        const removedStudentIds: StudentId[] = Array.from(stateProject.students.values())
            .filter((student: Student) => student.mentorLessonId === props.mentorLesson.id && !payload.studentIds.includes(student.id))
            .map((student: Student) => student.id);

        mallocDispatch!({ type: "EDIT_MENTOR_LESSON", payload: {
                projectId: projectId as ProjectId,
                mentorLessonId: props.mentorLesson.id,
                day: payload.day,
                lesson: payload.lesson,
                teacherId: payload.teacherId
            } });

        mallocDispatch!({ type: "ALLOC_STUDENTS", payload: {
            projectId: projectId as ProjectId,
            mentorLessonId: props.mentorLesson.id,
            studentIds: payload.studentIds
        }});

        mallocDispatch!({ type: "ALLOC_STUDENTS", payload: {
            projectId: projectId as ProjectId,
            mentorLessonId: -1,
            studentIds: removedStudentIds
        } })

        const rollback = () => {
            mallocDispatch!({
                type: "OVERRIDE_MENTOR_LESSON", payload: {
                    projectId: projectId as ProjectId,
                    mentorLessonId: props.mentorLesson.id,
                    mentorLesson: cachedOldMentorLesson
                } });

            for (const [mentorLessonId, studentIds] of oldStudents) {
                mallocDispatch!({ type: "ALLOC_STUDENTS", payload: {
                    projectId: projectId as ProjectId,
                    mentorLessonId: mentorLessonId,
                    studentIds: studentIds
                }});
            }
        }

        const editMentorLessonResult: MentorLesson | undefined = await window.electronAPI.editMentorLesson(projectId as ProjectId,
            props.mentorLesson.id, payload.day, payload.lesson, payload.teacherId, grade);
        const allocateStudentsResult: boolean = await window.electronAPI.allocateStudents(projectId as ProjectId,
            props.mentorLesson.id, payload.studentIds);
        const unallocatedStudentsResult: boolean = await window.electronAPI.allocateStudents(projectId as ProjectId,
            -1, removedStudentIds);

        if (editMentorLessonResult && allocateStudentsResult && unallocatedStudentsResult) {
            setIsEditing(false);
        } else {
            rollback();
        }
    }

    return (
        <div className="mentor-lesson-header">
            <div className="mentor-lesson-header-actions">
                <h3>{teacher ? getTeacherName(teacher) : getTranslated("errors.no_teacher_assigned")} ⦁ {students.length}</h3>
                <div>
                    <img onClick={() => setIsEditing(true)} src={editIcon} alt="Edit" className="icon clickable"/>
                    <img onClick={() => setIsDeleting(true)} src={trashcanIcon} alt="Delete" className="icon clickable"/>
                </div>
            </div>
            <div className="header-tags">
                { (props.mentorLesson.day > 0 || props.mentorLesson.lesson > 0) && (
                    <>
                        <p className="tag">{props.mentorLesson.day != Day.Unspecified ? toDayText(props.mentorLesson.day) : getTranslated("errors.no_day_specified")}</p>
                        { props.mentorLesson.lesson > 0 && <p className="tag">{props.mentorLesson.lesson}.</p> }
                    </>
                )}
            </div>

            { isEditing && <MentorLessonDataModalComp onClosed={() => setIsEditing(false)}
                                                      confirmButtonText={getTranslated("actions.save_changes")}
                                                      onApplyChanges={onApplyMentorLessonChanges} mentorLessonId={props.mentorLesson.id}/> }

            { isDeleting && <ConfirmationModal onClosed={() => setIsDeleting(false)} onCancel={() => setIsDeleting(false)}
                                               onConfirm={deleteMentorLesson} isCancelPrimary
                                               confirmationHeader={getTranslated("confirmation.delete_header")}
                                               confirmationDescription={getTranslated("confirmation.delete_mentor_lesson")}
                                               confirmationButton={getTranslated("actions.delete")} /> }
        </div>
    )

}

export default MentorLessonHeaderComp;