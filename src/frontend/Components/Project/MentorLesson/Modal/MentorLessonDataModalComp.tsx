import Modal from "../../../Generic/Modal/Modal";
import {MallocState, StateProject} from "../../../../Contexts/Malloc/States/MallocState";
import {useMallocState} from "../../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";
import {
    AllocationUnit,
    Course,
    Day,
    MentorLesson, MentorLessonId,
    ProjectId,
    Student,
    StudentId,
    Teacher,
    TeacherId
} from "../../../../../shared/types";
import {RefObject, useMemo, useRef, useState} from "react";
import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";
import StudentsSelectorComp from "../../../Generic/Students/Selector/StudentsSelectorComp";
import {isValidTeacherForStudent} from "../../../../Helpers/studentsHelpers";
import "./MentorLessonDataModal.css"
import {
    getFilteredStudentsPerAllocationUnit,
    getFilteredStudentsPerAllocationUnitSortNumber
} from "../../../../Helpers/allocationUnits";
import {useAllocationUnits} from "../../../../Contexts/AllocationUnits/AllocationUnitsContext";
import LogicalStudentsGroupComp from "../../Students/LogicalStudentsGroupComp";

export interface ApplyMentorLessonChangesPayload {
    teacherId: TeacherId,
    day: Day,
    lesson: number,
    studentIds: StudentId[]
}

interface Props {
    mentorLessonId?: MentorLessonId;
    confirmButtonText: string;
    onApplyChanges: (payload: ApplyMentorLessonChangesPayload) => void;
    onClosed: () => void;
}

const MentorLessonDataModalComp = (props: Props) => {

    const getTranslated: GetTranslatedSignature = useTranslation();
    const { allocationUnits } = useAllocationUnits();
    const { projectId, grade } = useParams();

    const mallocState: MallocState = useMallocState();
    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);

    const teacherSelect: RefObject<HTMLSelectElement | null> = useRef<HTMLSelectElement>(null);
    const daySelect: RefObject<HTMLSelectElement | null> = useRef<HTMLSelectElement>(null);
    const lessonSelect: RefObject<HTMLInputElement | null> = useRef<HTMLInputElement>(null);

    const [isSelectingStudents, setIsSelectingStudents] = useState<boolean>(false);
    const [selectedStudentIds, setSelectedStudentIds] = useState<StudentId[]>(props.mentorLessonId ? Array.from(stateProject?.students.values() ?? [])
        .filter((student: Student) => student.mentorLessonId === props.mentorLessonId)
        .map((student: Student) => student.id) : []);

    const filteredStudentsPerAllocationUnit: Map<AllocationUnit, Student[]> = useMemo(() => {

        if (!stateProject) {
            return new Map();
        }

        const filteredStudentsPerAllocationUnit: Map<AllocationUnit, Student[]> = getFilteredStudentsPerAllocationUnit(
            stateProject, Array.from(allocationUnits.values()), props.mentorLessonId, grade);

        for (const [allocationUnit, filteredStudents] of filteredStudentsPerAllocationUnit) {
            filteredStudentsPerAllocationUnit.set(allocationUnit, filteredStudents.filter((student: Student) => selectedStudentIds.includes(student.id)));
        }

        return filteredStudentsPerAllocationUnit;

    }, [allocationUnits, grade, props.mentorLessonId, selectedStudentIds, stateProject]);

    function onApplyChanges() {
        if (!teacherSelect.current || !daySelect.current) {
            return;
        }

        const teacherId: TeacherId = Number(teacherSelect.current.value) as TeacherId;
        const day: Day = daySelect.current.value as unknown as Day;
        // eslint-disable-next-line no-constant-binary-expression
        const lesson: number = Number(lessonSelect.current?.value) ?? 0;

        props.onApplyChanges({
            teacherId: teacherId,
            day: day,
            lesson,
            studentIds: selectedStudentIds
        });
    }

    function getContextRelevantTeachers(): Teacher[] {
        if (!stateProject) {
            return [];
        }

        const contextRelevantTeacherIds: TeacherId[] = Array.from(
            new Set(
                Array.from(stateProject.courses.values())
                    .filter((course: Course) => course.grade === grade)
                    .map((course: Course) => course.teacher)
            )
        );

        return contextRelevantTeacherIds.map((teacherId: TeacherId) => stateProject.teachers.get(teacherId))
            .filter((teacher: Teacher | undefined) => teacher !== undefined).sort(((a: Teacher, b: Teacher) => a.shorthand.localeCompare(b.shorthand)));
    }

    function onRemovedLogicalStudentsGroup(_: AllocationUnit, students: Student[]) {
        const filteredStudentIds: StudentId[] = students.map((student: Student) => student.id);

        setSelectedStudentIds((previous: StudentId[]) => {
            return previous.filter((existingStudentId: StudentId) => !filteredStudentIds.includes(existingStudentId));
        })
    }

    function allocateStudents(studentIds: StudentId[]) {
        setSelectedStudentIds(studentIds);
        setIsSelectingStudents(false);
    }

    function getTagsForStudents(students: Student[]): string[] {

        if (!stateProject) {
            return [];
        }

        const tags: Set<string> = new Set();
        for (const student of students) {
            const studentMentorLesson: MentorLesson | undefined = stateProject.mentorLessons.get(student.mentorLessonId);
            if (!studentMentorLesson) {
                return [];
            }

            const teacher: Teacher | undefined = stateProject.teachers.get(studentMentorLesson.teacherId);
            if (!teacher) {
                return [];
            }

            const mentorLessonAmount: number = Array.from(stateProject.students.values()).reduce((count: number, student: Student) => {
                if (student.mentorLessonId === studentMentorLesson.id) {
                    return count + 1;
                }
                return count;
            }, 0)
            tags.add(`${teacher.shorthand} ⦁ ${mentorLessonAmount}`);
        }

        return Array.from(tags);
    }

    return (
        <Modal onClosed={props.onClosed} modalSize="modal-x-medium"
               header={
                   <h2>{getTranslated("mentor_lessons.header")}</h2>
               }
               footer={
                   <div className="mentor-data-modal-footer">
                       <button className="button primary" onClick={onApplyChanges}>{props.confirmButtonText}</button>
                       <button className="button normal" onClick={() => props.onClosed()}>{getTranslated("actions.cancel")}</button>
                   </div>
               }
        >
            <div className="mentor-data-modal">
                <div className="grid">
                    <div className="modal-section-header">
                        <h3 className="section-title">{getTranslated("general.general_information")}</h3>
                        <hr className="line"/>
                    </div>

                    <div className="section-field teacher-selector">
                        <p>{getTranslated("general.teacher")}</p>
                        <select defaultValue={props.mentorLessonId ? stateProject?.mentorLessons.get(props.mentorLessonId)?.teacherId : undefined} ref={teacherSelect}>
                            {getContextRelevantTeachers().map((teacher: Teacher) => {
                                const mentorLessons: MentorLesson[] = Array.from(stateProject?.mentorLessons.values() ?? [])
                                    .filter((mentorLesson: MentorLesson) => mentorLesson.grade === grade && mentorLesson.teacherId === teacher.id);

                                return <option key={teacher.id} value={teacher.id}>{teacher.shorthand} ⦁ {mentorLessons.length}</option>
                            })}
                        </select>
                    </div>

                    <div className="modal-section-header">
                        <h3 className="section-title">{getTranslated("general.time")}</h3>
                        <hr className="line"/>
                    </div>

                    <div className="section-field day-selector">
                        <p>{getTranslated("general.day")}</p>
                        <select defaultValue={props.mentorLessonId ? stateProject?.mentorLessons.get(props.mentorLessonId)?.day : undefined} ref={daySelect}>
                            <option value={Number(Day.Unspecified)}>{getTranslated("general.unspecified")}</option>
                            <option value={Number(Day.Monday)}>{getTranslated("weekdays.monday")}</option>
                            <option value={Number(Day.Tuesday)}>{getTranslated("weekdays.tuesday")}</option>
                            <option value={Number(Day.Wednesday)}>{getTranslated("weekdays.wednesday")}</option>
                            <option value={Number(Day.Thursday)}>{getTranslated("weekdays.thursday")}</option>
                            <option value={Number(Day.Friday)}>{getTranslated("weekdays.friday")}</option>
                            <option value={Number(Day.Saturday)}>{getTranslated("weekdays.saturday")}</option>
                            <option value={Number(Day.Sunday)}>{getTranslated("weekdays.sunday")}</option>
                        </select>
                    </div>

                    <div className="section-field lesson-selector">
                        <p>{getTranslated("general.lesson")}</p>
                        <input ref={lessonSelect} type="number" defaultValue={props.mentorLessonId ? stateProject?.mentorLessons.get(props.mentorLessonId)?.lesson : undefined}
                               placeholder={getTranslated("general.unspecified")} min={0} max={13}/>
                    </div>

                    <div className="modal-section-header">
                        <h3 className="section-title">{getTranslated("students.students")} ⦁ {selectedStudentIds.length}</h3>
                        <hr className="line"/>
                    </div>
                </div>

                <div className="students-selector">
                    {Array.from(filteredStudentsPerAllocationUnit.entries())
                        .sort(getFilteredStudentsPerAllocationUnitSortNumber)
                        .map(([allocationUnit, filteredStudents]) => {
                        if (filteredStudents.length <= 0) {
                            return null;
                        }

                        return <LogicalStudentsGroupComp key={allocationUnit.id} filteredStudents={filteredStudents} onRemovedLogicalStudentsGroupCallback={onRemovedLogicalStudentsGroup}
                                                         displayingMentorLessonId={props.mentorLessonId} allocationUnit={allocationUnit} dndMetaTag="mentor-lesson-data-modal"/>
                    })}

                    <div onClick={() => setIsSelectingStudents(true)} className="button normal">{getTranslated("student_groups.edit_students")}</div>
                    { isSelectingStudents && stateProject &&
                        <StudentsSelectorComp onAllocate={allocateStudents} selectedStudentIds={selectedStudentIds}
                            allocateText={getTranslated("student_groups.edit_students")}
                            headerText={getTranslated("student_groups.edit_students")}
                            onClosed={() => setIsSelectingStudents(false)}
                            displayWhetherInIllegalMentorLesson getAdditionalStudentTags={getTagsForStudents}
                            shouldDisplayStudentCallback={(student: Student) => isValidTeacherForStudent(stateProject, student, Number(teacherSelect.current?.value))}/>
                    }
                </div>
            </div>
        </Modal>
    )

}

export default MentorLessonDataModalComp;