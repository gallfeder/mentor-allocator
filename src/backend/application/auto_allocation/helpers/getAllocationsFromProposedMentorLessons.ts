import {ProposedMentorLessonAllocation} from "../shared";
import {StudentAllocation} from "../../../shared/internal_types";
import {MentorLessonID} from "../../../../shared/types";

export default function (mentorLessons: Map<MentorLessonID, ProposedMentorLessonAllocation> | ProposedMentorLessonAllocation[]): StudentAllocation[] {
    const allocations: StudentAllocation[] = [];

    if (Array.isArray(mentorLessons)) {
        for (const ml of mentorLessons) {
            for (const elem of ml.allocatedAllocationElements) {
                for (const sID of elem.studentIDs) {
                    allocations.push({
                        student: sID,
                        allocation: ml.mentorLessonID
                    });
                }
            }
        }
    } else {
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
    }

    return allocations;
}