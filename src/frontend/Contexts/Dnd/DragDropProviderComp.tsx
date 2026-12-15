import {DragDropProvider} from "@dnd-kit/react";
import {matchPath, useLocation} from "react-router-dom";
import {useMallocDispatch, useMallocState} from "../Malloc/States/Hooks";
import {MentorLesson, MentorLessonId, ProjectId, StudentId, TeacherId} from "../../../shared/types";
import {MallocState, StateProject} from "../Malloc/States/MallocState";
import {ReactNode, useState} from "react";
import ConfirmationModal from "../../Components/Generic/Modal/ConfirmationModal";
import {GetTranslatedSignature} from "../Language/LanguageContext";
import {useTranslation} from "../Language/Hooks";

interface Props {
    children: ReactNode;
}

type IllegalStudentDropInformation = { studentIds: StudentId[], oldMentorLessonId: MentorLessonId, mentorLessonId: MentorLessonId };

const DragDropProviderComp = (props: Props) => {

    const location = useLocation();
    const getTranslated: GetTranslatedSignature = useTranslation();
    const match = matchPath({ path: "projects/:projectId/*" }, location.pathname);
    const projectId: ProjectId = match?.params.projectId as ProjectId;

    const [illegalStudentDropInformation, setIllegalStudentDropInformation] = useState<IllegalStudentDropInformation | undefined>();

    const mallocState: MallocState = useMallocState();
    const mallocDispatch = useMallocDispatch();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId);

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    function updateDragEndState(event: { operation; nativeEvent?: Event | undefined; canceled?: boolean; suspend?: () => { resume(): void; abort(): void; }; }) {
        if (!stateProject) {
            return;
        }

        const { source, target } = event.operation;

        if (source?.type === "student-card" && target?.type === "mentor-lesson") {

            const studentIds: StudentId[] = source.data.studentIds;
            const compatibleTeacherIds: TeacherId[] = source.data.compatibleTeacherIds;
            const oldMentorLessonId: MentorLessonId = source.data.fromMentorLessonId;

            const mentorLessonId: MentorLessonId = target.id;
            const mentorLesson: MentorLesson | undefined = stateProject.mentorLessons.get(mentorLessonId);
            if (!mentorLesson) {
                return;
            }

            const isValid: boolean = compatibleTeacherIds.includes(mentorLesson.teacherId);
            if (isValid) {
                allocateStudent(mentorLessonId, oldMentorLessonId, studentIds);
            } else {
                setIllegalStudentDropInformation({ studentIds: studentIds, oldMentorLessonId: oldMentorLessonId, mentorLessonId: Number(mentorLessonId) });
            }

        }
    }

    function allocateStudent(mentorLessonId: MentorLessonId, oldMentorLessonId: MentorLessonId, studentIds: StudentId[]) {
        mallocDispatch!({
            type: "ALLOC_STUDENTS", payload: {
                projectId: projectId,
                mentorLessonId: mentorLessonId,
                studentIds: studentIds
            }
        });

        window.electronAPI.allocateStudents(projectId, mentorLessonId, studentIds)
            .then((r: boolean) => {
                if (!r) {
                    mallocDispatch!({
                        type: "ALLOC_STUDENTS", payload: {
                            projectId: projectId,
                            mentorLessonId: oldMentorLessonId,
                            studentIds: studentIds
                        }
                    })
                }
            });
    }

    function onConfirmAllocateStudents() {
        if (!illegalStudentDropInformation || !stateProject) {
            return;
        }

        allocateStudent(illegalStudentDropInformation.mentorLessonId, illegalStudentDropInformation.oldMentorLessonId, illegalStudentDropInformation.studentIds);
        setIllegalStudentDropInformation(undefined);
    }

    return (
        <DragDropProvider
            onDragEnd={(event) => {
                updateDragEndState(event);
            }}
        >
            <>
                {props.children}

                { illegalStudentDropInformation && <ConfirmationModal isCancelPrimary  onClosed={() => setIllegalStudentDropInformation(undefined)}
                                                                      onConfirm={onConfirmAllocateStudents}
                                                                      onCancel={() => setIllegalStudentDropInformation(undefined)}
                                                                      confirmationHeader={getTranslated("students.irregular_allocation")}
                                                                      confirmationDescription={getTranslated("students.illegal_allocate")}
                                                                      confirmationButton={getTranslated("actions.allocate")}/> }
            </>
        </DragDropProvider>
    )

}

export default DragDropProviderComp;