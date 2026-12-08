import {MentorLessonID, Student, StudentGroup, StudentID} from "../../shared/types";

export default function (lesson: MentorLessonID, students: StudentID[], storedStudents: Student[], studentGroups: StudentGroup[]): boolean {
    const mappedStudents = new Map<StudentID, Student>(storedStudents.map(s => [s.id, s]));

    const allocateWith = new Map<StudentID, Set<StudentID>>();

    for (const group of studentGroups) {
        for (const student of students) {
            if (group.studentIDs.findIndex(s => s == student) != -1) {
                const allocations = allocateWith.get(student);
                const allocationsArray = Array.from(allocations ?? []);

                allocateWith.set(student, new Set<StudentID>([
                    ...allocationsArray,
                    ...group.studentIDs
                ]));
            }
        }
    }

    if (lesson != -1) {
        for (const student of students) {
            const studentGroup = allocateWith.get(student);
            if (!studentGroup) {
                continue;
            }

            for (const member of studentGroup) {
                if (students.findIndex(s => s == member) != -1) {
                    continue;
                }
                const memberStudent = mappedStudents.get(member);
                if (memberStudent && memberStudent.mentorLessonId != -1 && memberStudent.mentorLessonId != lesson) {
                    console.log("Could not facilitate allocation of students to mentor lesson as this allocation would split the student group!");
                    return true;
                }
            }
        }
    }
    return false;
}
