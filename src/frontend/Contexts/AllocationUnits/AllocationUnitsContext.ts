import {AllocationUnit} from "../../../shared/types";
import {createContext, useContext} from "react";

interface ProjectAllocationUnits {
    allocationUnits: AllocationUnit[];
}

export const ProjectAllocationContext = createContext<ProjectAllocationUnits>({ allocationUnits: [] });

export function useAllocationUnits() {
    return useContext(ProjectAllocationContext);
}