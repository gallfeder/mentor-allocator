import {MentorLessonID} from "../../../../shared/types";
import {AllocationElement, ProposedMentorLessonAllocation} from "../shared";
import getPossibleMentorLessonTeachersInGrade from "./getPossibleMentorLessonTeachersInGrade";

export default function (mentorLesson: ProposedMentorLessonAllocation, unallocatedAllocationElements: AllocationElement[], mentorLessons?: Map<MentorLessonID, ProposedMentorLessonAllocation>): AllocationElement[] {
    const possibleElems = unallocatedAllocationElements.filter(e => e.compatibleTeacherIDs.findIndex(t => t == mentorLesson.teacherID) != -1);
    if (possibleElems.length == 0) {
        return [];
    }

    if (!mentorLessons) {
        return possibleElems;
    }

    return possibleElems.sort((aElem, bElem): number => {
        if (aElem.studentIDs.length > 1 || bElem.studentIDs.length > 1) {
            return bElem.studentIDs.length - aElem.studentIDs.length;
        }

        const possibleTeachers = getPossibleMentorLessonTeachersInGrade(mentorLessons, mentorLesson.grade);

        const aTeachers = aElem.compatibleTeacherIDs.filter(teacher => possibleTeachers.has(teacher)) ?? [];
        const bTeachers = bElem.compatibleTeacherIDs.filter(teacher => possibleTeachers.has(teacher)) ?? [];

        return aTeachers.length - bTeachers.length;
    });
}