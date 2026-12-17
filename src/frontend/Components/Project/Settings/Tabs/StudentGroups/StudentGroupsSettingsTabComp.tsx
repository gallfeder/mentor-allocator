import {GetTranslatedSignature} from "../../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../../Contexts/Language/Hooks";
import {MallocState, StateProject} from "../../../../../Contexts/Malloc/States/MallocState";
import {useMallocDispatch, useMallocState} from "../../../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";
import {
    MentorLessonId,
    ProjectId, Student,
    StudentGroup,
    StudentGroupId,
    StudentGroupReturnType,
    StudentId
} from "../../../../../../shared/types";
import StudentGroupComp from "./StudentGroupComp";
import {useState} from "react";
import StudentsSelectorComp from "../../../../Generic/Students/Selector/StudentsSelectorComp";

const StudentGroupsSettingsTabComp = () => {

    const { projectId } = useParams();
    const getTranslated: GetTranslatedSignature = useTranslation();

    const mallocState: MallocState = useMallocState();
    const mallocDispatch = useMallocDispatch();

    const [isCreating, setIsCreating] = useState<boolean>(false);

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    if (!stateProject) {
        return null;
    }

    async function createStudentGroup(studentIds: StudentId[]) {
        if (!stateProject) {
            return;
        }

        // eslint-disable-next-line react-hooks/purity
        const predictedStudentGroupsId: StudentGroupId = Date.now() * -1;

        const previousStudentIds: Map<MentorLessonId, StudentId[]> = new Map();
        for (const studentId of studentIds) {
            const student: Student | undefined = stateProject.students.get(studentId);
            if (!student) {
                return;
            }

            const existingStudentIds: StudentId[] = previousStudentIds.get(student.mentorLessonId) ?? [];
            previousStudentIds.set(student.mentorLessonId, [...existingStudentIds, studentId]);
        }

        mallocDispatch!({ type: "CREATE_STUDENTS_GROUP_OPTIMISTIC", payload: {
            projectId: projectId as ProjectId,
            predictedStudentGroupsId: predictedStudentGroupsId,
            studentIds: studentIds
        }});

        const createStudentGroupResult: StudentGroupReturnType | undefined = await window.electronAPI.createStudentGroup(projectId as ProjectId, studentIds, true);

        if (createStudentGroupResult) {
            mallocDispatch!({ type: "CREATE_STUDENTS_GROUP_SUCCEEDED", payload: {
                projectId: projectId as ProjectId,
                predictedStudentGroupsId: predictedStudentGroupsId,
                createStudentsGroupResult: createStudentGroupResult
            } });

            setIsCreating(false);
        } else {
            mallocDispatch!({ type: "CREATE_STUDENTS_GROUP_FAILED", payload: {
                projectId: projectId as ProjectId,
                studentGroupId: predictedStudentGroupsId,
                previousMentorStudentRelation: previousStudentIds
            } });
        }
    }

    return (
        <div className="settings-tab">
            <nav>
                <h2>{getTranslated("projects.settings.student_groups.header")}</h2>
                <hr className="line"/>
                <p className="description">{getTranslated("projects.settings.student_groups.description")}</p>
            </nav>

            <div className="settings-body">
                <hr className="line"/>
                <div className="student-groups">
                    { Array.from(stateProject.studentGroups.values()).map((studentGroup: StudentGroup) => {
                        return <StudentGroupComp key={studentGroup.id} studentGroup={studentGroup}/>
                    }) }
                    <div onClick={() => setIsCreating(true)} className="button normal add-student-group">+</div>
                </div>
            </div>

            { isCreating && <StudentsSelectorComp onAllocate={createStudentGroup} selectedStudentIds={[]}
                                                  onClosed={() => setIsCreating(false)} displayAsNormalStudents
                                                  allocateText={getTranslated("student_groups.create")} headerText={getTranslated("student_groups.create")}/> }
        </div>
    )

}

export default StudentGroupsSettingsTabComp;