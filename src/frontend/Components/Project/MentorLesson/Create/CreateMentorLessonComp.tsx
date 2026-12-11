import {useState} from "react";
import "./CreateMentorLesson.css"
import {MentorLessonId, ProjectId} from "../../../../../shared/types";
import {useMallocDispatch, useMallocState} from "../../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";
import {MallocState, StateProject} from "../../../../Contexts/Malloc/States/MallocState";
import {createPortal} from "react-dom";
import MentorLessonDataModalComp, {ApplyMentorLessonChangesPayload} from "./MentorLessonDataModalComp";

const CreateMentorLessonComp = () => {

    const mallocState: MallocState = useMallocState();
    const mallocDispatch = useMallocDispatch();
    const [isCreating, setIsCreating] = useState<boolean>(false);
    const { projectId, grade } = useParams();

    async function createMentorLesson(payload: ApplyMentorLessonChangesPayload): Promise<void> {
        if (!grade) {
            return;
        }

        const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
        if (!stateProject) {
            return;
        }

        setIsCreating(false);
        const predictedMentorLessonId: MentorLessonId = Date.now() * -1;

        mallocDispatch!({ type: "CREATE_MENTOR_LESSON_OPTIMISTIC", payload: {
                projectId: projectId as ProjectId,
                predictedMentorLessonId: predictedMentorLessonId,
                teacherId: payload.teacherId,
                day: payload.day,
                lesson: payload.lesson,
                grade: grade!
            }
        });

        const mentorLessonId: MentorLessonId | undefined = await window.electronAPI.createMentorLesson(
            projectId as ProjectId, Number(payload.day), payload.lesson, payload.teacherId, grade
        );
        if (mentorLessonId) {
            mallocDispatch!({ type: "CREATE_MENTOR_LESSON_SUCCEEDED", payload: {
                    projectId: projectId as ProjectId,
                    predictedMentorLessonId: predictedMentorLessonId,
                    newMentorLessonId: mentorLessonId
                }
            });
        } else {
            mallocDispatch!({ type: "CREATE_MENTOR_LESSON_FAILED", payload: {
                    projectId: projectId as ProjectId,
                    mentorLessonId: predictedMentorLessonId
                }
            });
        }
    }

    return (
        <div onClick={() => setIsCreating(true)} className="mentor-lesson-create mentor-lesson button normal">
            <p>+</p>
            { isCreating && createPortal(<MentorLessonDataModalComp onApplyChanges={createMentorLesson} onClosed={() => setIsCreating(false)}/>, document.body) }
        </div>
    )

}

export default CreateMentorLessonComp;