import {Project} from "../../../shared/types";
import {StudentAllocation} from "../../shared/internal_types";
import {
    AllocationParameters, getUnallocatedStudentsSize,
} from "./shared";
import formatDataForAutomaticAllocation from "./helpers/formatDataForAutomaticAllocation";
import getAllocationsFromProposedMentorLessons from "./helpers/getAllocationsFromProposedMentorLessons";
import getAllocationVariance from "./helpers/getAllocationVariance";
import optimiseAllocations from "./steps/optimiseAllocations";
import fillUnallocatedToAllocations from "./steps/fillUnallocatedToAllocations";
import initialAllocations from "./steps/initialAllocations";

export default function (project: Project): StudentAllocation[] {
    const {mentorLessons, unallocatedAllocationElements, students, targetStudentsPerLesson} = formatDataForAutomaticAllocation(project);

    const original: AllocationParameters = initialAllocations({mentorLessons, unallocatedAllocationElements}, targetStudentsPerLesson, students);

    const optimised = optimiseAllocations(original, targetStudentsPerLesson);

    const originalVariance = getAllocationVariance(original);
    const optimisedVariance = getAllocationVariance(optimised);

    const statText = `(Initial: ${originalVariance} variance & ${getUnallocatedStudentsSize(original.unallocatedAllocationElements)} unallocated; Optimised: ${optimisedVariance} variance & ${getUnallocatedStudentsSize(optimised.unallocatedAllocationElements)} unallocated)`;

    if (original.unallocatedAllocationElements.size == 0) {
        if (originalVariance < optimisedVariance) {
            console.info(`Auto alloc done: Taking initially calculated allocation due to its lower variance. ${statText}`);
            return getAllocationsFromProposedMentorLessons(original.mentorLessons);
        } else {
            console.info(`Auto alloc done: Taking optimised allocation due to its lower variance. ${statText}`);
            return getAllocationsFromProposedMentorLessons(optimised.mentorLessons);
        }
    }

    if (optimised.unallocatedAllocationElements.size == 0) {
        console.info(`Auto alloc done: Taking optimised allocation as everyone is allocated there but not in the initially calculated allocation. ${statText}`);
        return getAllocationsFromProposedMentorLessons(optimised.mentorLessons);
    }

    const filledOriginal = fillUnallocatedToAllocations(original, targetStudentsPerLesson);
    const filledOptimised = fillUnallocatedToAllocations(optimised, targetStudentsPerLesson);

    const filledOriginalVariance = getAllocationVariance(filledOriginal);
    const filledOptimisedVariance = getAllocationVariance(filledOptimised);

    const fOrLeft = getUnallocatedStudentsSize(filledOriginal.unallocatedAllocationElements);
    const fOpLeft = getUnallocatedStudentsSize(filledOptimised.unallocatedAllocationElements);

    const statTextFilled = `(Initial: ${filledOriginalVariance} variance & ${fOrLeft} unallocated; Optimised: ${filledOptimisedVariance} variance & ${fOpLeft} unallocated)`;

    if (fOrLeft < fOpLeft) {
        console.info(`Auto alloc done: Taking filled version from the initially calculated allocation as it leaves less students unallocated. ${statTextFilled}`);
        return getAllocationsFromProposedMentorLessons(filledOriginal.mentorLessons);
    }
    if (fOrLeft > fOpLeft) {
        console.info(`Auto alloc done: Taking filled version from the optimised allocation as it leaves less students unallocated. ${statTextFilled}`);
        return getAllocationsFromProposedMentorLessons(filledOptimised.mentorLessons);
    }

    if (filledOriginalVariance < filledOptimisedVariance) {
        console.info(`Auto alloc done: Taking filled version from the initially calculated allocation due to its lower variance. ${statTextFilled}`);
        return getAllocationsFromProposedMentorLessons(filledOriginal.mentorLessons);
    }

    console.info(`Auto alloc done: Taking filled version from the optimised allocation due to its lower variance. ${statTextFilled}`);
    return getAllocationsFromProposedMentorLessons(filledOptimised.mentorLessons);
}
