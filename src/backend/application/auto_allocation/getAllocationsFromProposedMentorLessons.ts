import {ProposedMentorLessonAllocation} from "./shared";
import {StudentAllocation} from "../../shared/internal_types";
import {MentorLessonID} from "../../../shared/types";

export default function (mentorLessons: Map<MentorLessonID, ProposedMentorLessonAllocation>): StudentAllocation[] {
    const allocations: StudentAllocation[] = [];

    for (const [mlID, ml] of mentorLessons) {
        for (const elem of ml.allocatedAllocationElements) {
            for (const sID of elem.studentIDs) {
                allocations.push({
                    student: sID,
                    allocation: mlID
                });
            }
        }
    }

    return allocations;
}