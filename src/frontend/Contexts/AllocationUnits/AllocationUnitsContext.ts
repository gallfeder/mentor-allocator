import {AllocationUnit, AllocationUnitId} from "../../../shared/types";
import {createContext, useContext} from "react";

interface ProjectAllocationUnits {
    allocationUnits: Map<AllocationUnitId, AllocationUnit>;
}

export const ProjectAllocationContext = createContext<ProjectAllocationUnits>({ allocationUnits: new Map() });

export function useAllocationUnits() {
    return useContext(ProjectAllocationContext);
}