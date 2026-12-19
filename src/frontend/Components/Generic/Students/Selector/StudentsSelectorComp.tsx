import Modal from "../../Modal/Modal";
import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";
import {MallocState, StateProject} from "../../../../Contexts/Malloc/States/MallocState";
import {useMallocState} from "../../../../Contexts/Malloc/States/Hooks";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import searchIcon from "../../../../public/search-icon.svg";
import "../../../Project/Settings/Tabs/StudentGroups/StudentGroups.css"
import {useParams} from "react-router-dom";
import {AllocationUnit, ProjectId, Student, StudentId} from "../../../../../shared/types";
import StudentSelectorComp from "./StudentSelectorComp";
import {Dispatch, SetStateAction, useMemo, useState} from "react";
import "./StudentSelector.css"
import {useAllocationUnits} from "../../../../Contexts/AllocationUnits/AllocationUnitsContext";
import {
    getFilteredStudentsPerAllocationUnit,
    getFilteredStudentsPerAllocationUnitSortNumberByName
} from "../../../../Helpers/allocationUnits";

export interface SelectorProps {
    filteredStudents: Student[];
    selectedStudentIds: StudentId[];
    setSelectedStudentIds: Dispatch<SetStateAction<StudentId[]>>;
    getAdditionalStudentTags?: (students: Student[]) => string[];
    displayWhetherInIllegalMentorLesson?: boolean;
}

interface Props {
    onAllocate: (newStudents: StudentId[]) => void;
    onClosed: () => void;
    selectedStudentIds: StudentId[];
    headerText: string;
    allocateText: string;
    displayAsNormalStudents?: boolean;
    shouldDisplayStudentCallback?: (student: Student) => boolean;
    displayWhetherInIllegalMentorLesson?: boolean;
    getAdditionalStudentTags?: (students: Student[]) => string[];
}

const StudentsSelectorComp = (props: Props) => {

    const { projectId, grade } = useParams();
    const { allocationUnits } = useAllocationUnits();
    const getTranslated: GetTranslatedSignature = useTranslation();

    const mallocState: MallocState = useMallocState();
    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);

    const [selectedStudentIds, setSelectedStudentIds] = useState<StudentId[]>(props.selectedStudentIds);
    const [studentNameFilter, setStudentNameFilter] = useState<string>("");

    const filteredStudentsPerAllocationUnit: Map<AllocationUnit, Student[]> = useMemo(() => {

        if (!stateProject) {
            return new Map();
        }

        const normalizedFilter: string = studentNameFilter.replace(/\s+/g, "").toLowerCase();

        return getFilteredStudentsPerAllocationUnit(stateProject, Array.from(allocationUnits.values()), undefined, grade,
            (unitStudents: Student[]): boolean => {
                if (normalizedFilter.length > 0) {
                    const isRelevantStudent: boolean = unitStudents.some((student: Student): boolean => {
                        const fullName: string = `${student.name}${student.surname}`.replace(/\s+/g, "").toLowerCase();
                        return fullName.includes(normalizedFilter);
                    });

                    if (!isRelevantStudent) {
                        return false;
                    }
                }

                if (!props.shouldDisplayStudentCallback) {
                    return true;
                }

                return unitStudents.every((student: Student) => props.shouldDisplayStudentCallback!(student));
            }
        );

    }, [allocationUnits, grade, props.shouldDisplayStudentCallback, stateProject, studentNameFilter])


    function onAllocate() {
        props.onAllocate(selectedStudentIds);
    }

    function getSortNumber([_, aStudents]: [AllocationUnit, Student[]], [__, bStudents]: [AllocationUnit, Student[]]): number {
        const aSelected: boolean = aStudents.length > 0 && aStudents.every((s: Student) => selectedStudentIds.includes(s.id));
        const bSelected: boolean = bStudents.length > 0 && bStudents.every((s: Student) => selectedStudentIds.includes(s.id));

        if (aSelected !== bSelected) {
            return aSelected ? -1 : 1;
        }

        return getFilteredStudentsPerAllocationUnitSortNumberByName([_, aStudents], [__, bStudents]);
    }

    return (
        <Modal onClosed={props.onClosed} modalSize="modal-medium"
               header={
                   <h2>{props.headerText}</h2>
               }
               footer={
                   <>
                       <button onClick={onAllocate} className="button primary">{props.allocateText}</button>
                       <button onClick={() => props.onClosed()} className="button normal">{getTranslated("actions.cancel")}</button>
                   </>
               }
        >
            <div className="student-selector-body">
                <div className="search-bar">
                    <input onChange={(e) => setStudentNameFilter(e.target.value)} value={studentNameFilter}
                           placeholder={getTranslated("students.name")} type="text"/>
                    <img src={searchIcon} alt="" className="icon"/>
                </div>

                <hr className="line"/>

                <div className="selectable-students scroller">
                    { props.displayAsNormalStudents ? (
                        <>
                            {Array.from(filteredStudentsPerAllocationUnit.entries())
                                .sort(getSortNumber)
                                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                                .map(([_, filteredStudents])=> filteredStudents.map((student: Student) => {
                                    if (filteredStudents.length <= 0) {
                                        return null;
                                    }

                                    return <StudentSelectorComp key={student.id} filteredStudents={[student]} getAdditionalStudentTags={props.getAdditionalStudentTags}
                                                                displayWhetherInIllegalMentorLesson={props.displayWhetherInIllegalMentorLesson}
                                                                setSelectedStudentIds={setSelectedStudentIds} selectedStudentIds={selectedStudentIds}/>
                            }))}
                        </>
                    ) : (
                        <>
                            {Array.from(filteredStudentsPerAllocationUnit.entries())
                                .sort(getSortNumber)
                                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                                .map(([_, filteredStudents], idx: number) => {
                                    if (filteredStudents.length <= 0) {
                                        return null;
                                    }

                                    return <StudentSelectorComp key={idx} filteredStudents={filteredStudents} getAdditionalStudentTags={props.getAdditionalStudentTags}
                                                                displayWhetherInIllegalMentorLesson={props.displayWhetherInIllegalMentorLesson}
                                                                selectedStudentIds={selectedStudentIds} setSelectedStudentIds={setSelectedStudentIds}/>}
                            )}
                        </>
                    ) }
                </div>
            </div>
        </Modal>
    )

}

export default StudentsSelectorComp;