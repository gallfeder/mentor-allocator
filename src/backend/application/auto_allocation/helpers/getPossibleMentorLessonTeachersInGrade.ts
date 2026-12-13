import {MentorLessonID, TeacherID} from "../../../../shared/types";
import {ProposedMentorLessonAllocation} from "../shared";

export default function (mentorLessons: Map<MentorLessonID, ProposedMentorLessonAllocation>, grade: string): Set<TeacherID> {
    const possible = new Set<TeacherID>();

    for (const [,ml] of mentorLessons) {
        if (ml.grade != grade) {
            continue;
        }
        possible.add(ml.teacherID);
    }

    return possible;
}