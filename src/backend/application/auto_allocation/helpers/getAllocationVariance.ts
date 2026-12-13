import {AllocationParameters, mentorLessonAllocationSize, ProposedMentorLessonAllocation} from "../shared";

export default function ({mentorLessons}: AllocationParameters): number {
    const gradeLessons = new Map<string, ProposedMentorLessonAllocation[]>();
    const gradeLessonAllocationSum = new Map<string, number>();

    for (const [,ml] of mentorLessons) {
        const lessons = gradeLessons.get(ml.grade);
        const prevSum = gradeLessonAllocationSum.get(ml.grade) ?? 0;

        gradeLessonAllocationSum.set(ml.grade, prevSum + mentorLessonAllocationSize(ml))

        if (!lessons) {
            gradeLessons.set(ml.grade, [ml]);
            continue;
        }
        lessons.push(ml);
    }

    const gradeVariances = Array.from(gradeLessons).map(([grade, lessons]) => {
        const numLessons = lessons.length;
        const sum = gradeLessonAllocationSum.get(grade) ?? 0;

        const avg = numLessons == 0 ? 0 : sum / numLessons;
        let varianceSum = 0;

        for (const ml of lessons) {
            varianceSum += Math.pow(mentorLessonAllocationSize(ml) - avg, 2);
        }

        return numLessons == 0 ? 0 : varianceSum / numLessons;
    });

    return gradeVariances.length == 0 ? 0 : gradeVariances.reduce((prev, current) => prev + current);
}