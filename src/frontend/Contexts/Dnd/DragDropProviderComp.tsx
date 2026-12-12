import {DragDropProvider} from "@dnd-kit/react";
import {matchPath, useLocation} from "react-router-dom";
import {useMallocDispatch, useMallocState} from "../Malloc/States/Hooks";
import {MentorLessonId, ProjectId, Student, StudentId} from "../../../shared/types";
import {MallocState, StateProject} from "../Malloc/States/MallocState";
import {isValidMentorLessonForStudent} from "../../Helpers/studentsHelpers";
import {useState} from "react";
import ConfirmationModal from "../../Components/Generic/Modal/ConfirmationModal";
import {GetTranslatedSignature} from "../Language/LanguageContext";
import {useTranslation} from "../Language/Hooks";

interface Props {
    children: React.ReactNode;
}

type IllegalStudentDropInformation = { studentId: StudentId, mentorLessonId: MentorLessonId };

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
            const student: Student | undefined = stateProject.students.get(source.id);
            if (!student) {
                return;
            }

            const mentorLessonId: MentorLessonId = target.id;
            const oldMentorLessonId: MentorLessonId = student.mentorLessonId;

            if (isValidMentorLessonForStudent(stateProject, student, mentorLessonId)) {
                allocateStudent(mentorLessonId, oldMentorLessonId, Number(source.id));
            } else {
                setIllegalStudentDropInformation({ studentId: Number(source.id), mentorLessonId: Number(mentorLessonId) });
            }
        }
    }

    function allocateStudent(mentorLessonId: MentorLessonId, oldMentorLessonId: MentorLessonId, studentId: StudentId) {
        mallocDispatch!({
            type: "ALLOC_STUDENTS", payload: {
                projectId: projectId,
                mentorLessonId: mentorLessonId,
                studentIds: [studentId]
            }
        });

        window.electronAPI.allocateStudents(projectId, mentorLessonId, [studentId])
            .then((r: boolean) => {
                if (!r) {
                    mallocDispatch!({
                        type: "ALLOC_STUDENTS", payload: {
                            projectId: projectId,
                            mentorLessonId: oldMentorLessonId,
                            studentIds: [studentId]
                        }
                    })
                }
            });
    }

    function onConfirmAllocateStudents() {
        if (!illegalStudentDropInformation || !stateProject) {
            return;
        }

        const student: Student | undefined = stateProject.students.get(illegalStudentDropInformation.studentId);
        if (!student) {
            return;
        }

        const oldMentorLessonId: MentorLessonId = student.mentorLessonId;

        allocateStudent(illegalStudentDropInformation.mentorLessonId, oldMentorLessonId, illegalStudentDropInformation.studentId);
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