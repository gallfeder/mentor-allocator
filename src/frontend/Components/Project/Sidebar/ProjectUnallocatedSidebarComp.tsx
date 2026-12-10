import {useMallocDispatch, useMallocState} from "../../../Models/States/Hooks";
import {useParams} from "react-router-dom";
import {ProjectId, Student} from "../../../../shared/types";
import StudentsCardComp from "../MentorLesson/Students/StudentsCardComp";
import {MallocState, StateProject} from "../../../Models/States/MallocState";
import {useDragOperation, useDroppable} from "@dnd-kit/react";
import {CollisionPriority} from "@dnd-kit/abstract";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";

const ProjectUnallocatedSidebarComp = () => {

    const getTranslated: GetTranslatedSignature = useTranslation();
    const mallocDispatch = useMallocDispatch();
    const mallocState: MallocState = useMallocState();
    const { projectId, grade } = useParams();

    const operation = useDragOperation();
    const { ref: droppableRef, isDropTarget } = useDroppable({
        id: -1,
        type: "mentor-lesson",
        disabled: false,
        collisionPriority: CollisionPriority.Highest
    });

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    const students: Student[] = Array.from(stateProject?.students.values() ?? []).filter((student: Student) => student.grade === grade);
    const unallocatedStudents: Student[] = students.filter((student: Student)=> student.mentorLessonId === -1);

    async function autoAllocate(): Promise<void> {
        const students: Student[] | undefined = await window.electronAPI.automaticallyAllocateStudents(projectId as ProjectId);
        if (!students) {
            return;
        }

        mallocDispatch!({ type: "SET_STUDENTS", payload: { projectId: projectId as ProjectId, students: students } });
    }

    function isStudentCardDropTarget(): boolean {
        return isDropTarget && operation.source?.type === "student-card";
    }

    return (
        <div ref={droppableRef} className={`project-unallocated-sidebar panel ${isStudentCardDropTarget() ? "valid-drop-target" : ""}`}>
            <h3>{getTranslated("students.unallocated_header")} ⦁ {unallocatedStudents.length}</h3>
            <div className="unallocated-students scroller">
                {unallocatedStudents.map((student: Student) => <StudentsCardComp key={student.id} student={student}/>)}
            </div>
            <button onClick={autoAllocate} className="auto-allocate button primary">{getTranslated("actions.automatically_allocate")}</button>
        </div>
    )

}

export default ProjectUnallocatedSidebarComp;