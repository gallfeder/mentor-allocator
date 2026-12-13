import {AllocationElement, AllocationParameters, ProposedMentorLessonAllocation} from "../shared";
import {MentorLessonID, Project, Student, StudentID, TeacherID} from "../../../../shared/types";
import getAllocationElements from "./getAllocationElements";

interface FormattedData extends AllocationParameters {
    targetStudentsPerLesson: Map<string, number>
    students: Map<StudentID, Student>
}

export default function (project: Project): FormattedData {
    const mentorLessons = new Map<MentorLessonID, ProposedMentorLessonAllocation>(project.mentorLessons.map(m => [
        m.id,
        {
            mentorLessonID: m.id,
            teacherID: m.teacherId,
            allocatedAllocationElements: [],
            grade: m.grade,
            untouchableAllocations: 0,
        }
    ]));
    const unallocatedStudents = new Set<StudentID>();

    for (const s of project.students) {
        if (s.mentorLessonId == -1) {
            unallocatedStudents.add(s.id);
            continue;
        }
        const allocatedTo = mentorLessons.get(s.mentorLessonId);
        if (!allocatedTo) {
            continue;
        }
        allocatedTo.untouchableAllocations++;
    }
    const grades = Array.from(new Set<string>(project.mentorLessons.map(ml => ml.grade)));
    const targetStudentsPerLesson = new Map<string, number>(
        grades.map(grade => [
            grade,
            Math.ceil(project.students.filter(s => s.grade == grade).length / project.mentorLessons.filter(s => s.grade == grade).length)
        ])
    );

    const studentTeachers = new Map<StudentID, TeacherID[]>();

    for (const course of project.courses) {
        if (course.students.length == 0) {
            continue;
        }

        for (const sID of course.students) {
            if (!unallocatedStudents.has(sID)) {
                continue;
            }

            const st = studentTeachers.get(sID);
            if (!st) {
                studentTeachers.set(sID, [course.teacher]);
            } else {
                st.push(course.teacher);
            }
        }
    }

    for (const student of unallocatedStudents) {
        const teacherIDs = studentTeachers.get(student);
        if (!teacherIDs || teacherIDs.length == 0) {
            unallocatedStudents.delete(student);
        }
    }

    const students = new Map<StudentID, Student>(project.students.map(s => [s.id, s]));

    const allocationElements = getAllocationElements(unallocatedStudents, project.studentGroups, studentTeachers);
    const unallocatedAllocationElements: Set<AllocationElement> = new Set<AllocationElement>(allocationElements);


    return {
        mentorLessons: mentorLessons,
        unallocatedAllocationElements: unallocatedAllocationElements,
        students: students,
        targetStudentsPerLesson: targetStudentsPerLesson
    };
}
