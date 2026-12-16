import {useMallocDispatch, useMallocState} from "../../../Contexts/Malloc/States/Hooks";
import {useParams} from "react-router-dom";
import {AllocationUnit, AllocationUnitId, ProjectId, Student} from "../../../../shared/types";
import {MallocState, StateProject} from "../../../Contexts/Malloc/States/MallocState";
import {useDragOperation, useDroppable} from "@dnd-kit/react";
import {CollisionPriority} from "@dnd-kit/abstract";
import {GetTranslatedSignature} from "../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../Contexts/Language/Hooks";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import searchIcon from "../../../public/search-icon.svg";
import {useMemo, useState} from "react";
import {useAllocationUnits} from "../../../Contexts/AllocationUnits/AllocationUnitsContext";
import LogicalStudentsGroupComp from "../Students/LogicalStudentsGroupComp";
import {getFilteredStudentsFromAllocationUnit} from "../../../Helpers/allocationUnits";

const ProjectUnallocatedSidebarComp = () => {

    const getTranslated: GetTranslatedSignature = useTranslation();
    const mallocDispatch = useMallocDispatch();
    const mallocState: MallocState = useMallocState();
    const { projectId, grade } = useParams();

    const { allocationUnits } = useAllocationUnits();

    const operation = useDragOperation();
    const { ref: droppableRef, isDropTarget } = useDroppable({
        id: -1,
        type: "mentor-lesson",
        disabled: false,
        collisionPriority: CollisionPriority.Highest
    });

    const [studentNameFilter, setStudentNameFilter] = useState<string>("");

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);
    const students: Student[] = Array.from(stateProject?.students.values() ?? []).filter((student: Student) => student.grade === grade);
    const unallocatedStudents: Student[] = students.filter((student: Student)=> student.mentorLessonId === -1);

    const filteredStudentsPerAllocationUnit: Map<AllocationUnitId, Student[]> = useMemo(() => {

        if (!stateProject) {
            return new Map<number, Student[]>();
        }

        const normalizedFilter: string = studentNameFilter.replace(/\s+/g, "").toLowerCase();

        const entries: [AllocationUnitId, Student[]][] = Array.from(allocationUnits.values()).map((allocationUnit: AllocationUnit): [number, Student[]] => {
            const unitStudents: Student[] = getFilteredStudentsFromAllocationUnit(stateProject, allocationUnit, -1, grade);

            if (normalizedFilter.length > 0) {
                const isRelevantStudent: boolean = unitStudents.some((student: Student): boolean => {
                    const fullName: string = `${student.name}${student.surname}`.replace(/\s+/g, "").toLowerCase();
                    return fullName.includes(normalizedFilter);
                });

                if (!isRelevantStudent) {
                    return [allocationUnit.id, []];
                }
            }

            return [allocationUnit.id, unitStudents];
        });

        return new Map<AllocationUnitId, Student[]>(entries);

    }, [allocationUnits, grade, stateProject, studentNameFilter])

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
            <div className="unallocated-sidebar-header">
                <h3>{getTranslated("students.unallocated_header")} ⦁ {unallocatedStudents.length}</h3>
                <div className="search-bar">
                    <input onChange={(e) => setStudentNameFilter(e.currentTarget.value)} value={studentNameFilter}
                           type="text" placeholder={getTranslated("students.name")}/>
                    <img src={searchIcon} alt="" className="icon"/>
                </div>
            </div>
            <hr className="line"/>
            <div className="unallocated-students scroller">
                {Array.from(allocationUnits.values()).map((allocationUnit: AllocationUnit) => {
                    const filteredStudents: Student[] | undefined = filteredStudentsPerAllocationUnit.get(allocationUnit.id);
                    if (!filteredStudents || filteredStudents.length === 0) {
                        return null;
                    }

                    return <LogicalStudentsGroupComp key={allocationUnit.id} filteredStudents={filteredStudents} displayingMentorLessonId={-1} allocationUnit={allocationUnit}/>
                })}
            </div>
            <button onClick={autoAllocate} className="auto-allocate button primary">{getTranslated("actions.automatically_allocate")}</button>
        </div>
    )

}

export default ProjectUnallocatedSidebarComp;