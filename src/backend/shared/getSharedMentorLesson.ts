import {MentorLessonID, Student} from "../../shared/types";


/**
 * Returns the mentor lesson all provided students share. Unallocated students are ignored.
 *
 * If there is not one shared mentor lesson, the function returns undefined. If no students are allocated it returns -1.
 *
 * @param students Students to extract shared mentor lesson from
 */
export default function (students: Student[]): MentorLessonID | undefined {
    let sharedMentorLessonID = -1;

    for (const student of students) {
        const ml = student.mentorLessonId;
        if (ml == -1) {
            continue;
        }
        if (sharedMentorLessonID != -1 && ml != sharedMentorLessonID) {
            return undefined;
        }

        sharedMentorLessonID = ml;
    }

    return sharedMentorLessonID;
}