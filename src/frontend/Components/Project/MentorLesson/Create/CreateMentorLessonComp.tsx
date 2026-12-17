import {useState} from "react";
import {MentorLessonId, ProjectId, Student, StudentId} from "../../../../../shared/types";
import {useMallocDispatch, useMallocState} from "../../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";
import {MallocState, StateProject} from "../../../../Contexts/Malloc/States/MallocState";
import {createPortal} from "react-dom";
import MentorLessonDataModalComp, {ApplyMentorLessonChangesPayload} from "../Modal/MentorLessonDataModalComp";
import "./CreateMentorLesson.css";
import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";

const CreateMentorLessonComp = () => {

    const { projectId, grade } = useParams();
    const getTranslated: GetTranslatedSignature = useTranslation();

    const mallocState: MallocState = useMallocState();
    const mallocDispatch = useMallocDispatch();
    const [isCreating, setIsCreating] = useState<boolean>(false);

    function createMentorLesson(payload: ApplyMentorLessonChangesPayload) {
        if (!grade) {
            return;
        }

        const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
        if (!stateProject) {
            return;
        }

        const oldStudentMentorLessons: Map<MentorLessonId, StudentId[]> = new Map();
        for (const studentId of payload.studentIds) {
            const student: Student | undefined = stateProject.students.get(studentId);
            if (!student) {
                continue;
            }
            const previousStudentIds: StudentId[] = oldStudentMentorLessons.get(student.mentorLessonId) ?? [];
            oldStudentMentorLessons.set(student.mentorLessonId, [...previousStudentIds, student.id])
        }

        const predictedMentorLessonId: MentorLessonId = Date.now() * -1;

        mallocDispatch!({ type: "CREATE_MENTOR_LESSON_OPTIMISTIC", payload: {
                projectId: projectId as ProjectId,
                predictedMentorLessonId: predictedMentorLessonId,
                studentIds: payload.studentIds,
                teacherId: payload.teacherId,
                day: payload.day,
                lesson: payload.lesson,
                grade: grade!
            }
        });

        window.electronAPI.createMentorLesson(projectId as ProjectId, Number(payload.day), payload.lesson, payload.teacherId, grade, payload.studentIds)
            .then((mentorLessonId: MentorLessonId | undefined) => {
                console.log(mentorLessonId);
                if (mentorLessonId) {
                    mallocDispatch!({ type: "CREATE_MENTOR_LESSON_SUCCEEDED", payload: {
                            projectId: projectId as ProjectId,
                            predictedMentorLessonId: predictedMentorLessonId,
                            newMentorLessonId: mentorLessonId
                        }
                    });
                    setIsCreating(false);
                } else {
                    mallocDispatch!({ type: "CREATE_MENTOR_LESSON_FAILED", payload: {
                            projectId: projectId as ProjectId,
                            mentorLessonId: predictedMentorLessonId
                        }
                    });

                    for (const [mentorLessonId, studentIds] of oldStudentMentorLessons) {
                        mallocDispatch!({ type: "ALLOC_STUDENTS", payload: {
                                projectId: projectId as ProjectId,
                                mentorLessonId: mentorLessonId,
                                studentIds: studentIds
                            } });
                    }
                }
            })
    }

    return (
        <div onClick={() => setIsCreating(true)} className="mentor-lesson mentor-lesson-create button normal">
            <p>+</p>
            { isCreating && createPortal(<MentorLessonDataModalComp onApplyChanges={createMentorLesson}
                                                                    confirmButtonText={getTranslated("mentor_lessons.create")}
                                                                    onClosed={() => setIsCreating(false)}/>, document.body) }
        </div>
    )

}

export default CreateMentorLessonComp;