import {Day, MentorLesson, ProjectId, Student, Teacher} from "../../../../shared/types";
import {MallocState, StateProject} from "../../../Models/States/MallocState";
import {useMallocState} from "../../../Models/States/Hooks";
import {useParams} from "react-router-dom";
import {getTeacherName} from "../../../Helpers/teacherHelpers";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";

interface Props {
    mentorLesson: MentorLesson;
}

const MentorLessonHeaderComp = (props: Props) => {

    const getTranslated: GetTranslatedSignature = useTranslation();
    const mallocState: MallocState = useMallocState();
    const { projectId, grade } = useParams();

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

    return (
        <div className="mentor-lesson-header">
            <h3>{teacher ? getTeacherName(teacher) : getTranslated("errors.no_teacher_assigned")} ⦁ {students.length}</h3>
            <div className="header-tags">
                { (props.mentorLesson.day > 0 || props.mentorLesson.lesson > 0) && (
                    <>
                        <p className="tag">{props.mentorLesson.day != Day.Unspecified ? toDayText(props.mentorLesson.day) : getTranslated("errors.no_day_specified")}</p>
                        { props.mentorLesson.lesson > 0 && <p className="tag">{props.mentorLesson.lesson}.</p> }
                    </>
                )}
            </div>
        </div>
    )

}

export default MentorLessonHeaderComp;