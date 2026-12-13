import {MentorLessonID, Project, Student, StudentID, TeacherID} from "../../../shared/types";
import {StudentAllocation} from "../../shared/internal_types";
import {AllocationElement, mentorLessonAllocationSize, ProposedMentorLessonAllocation} from "./shared";
import formatDataForAutomaticAllocation from "./formatDataForAutomaticAllocation";
import getAllocationsFromProposedMentorLessons from "./getAllocationsFromProposedMentorLessons";
import getAllocatableAllocationElementsForMentorLesson from "./getAllocatableAllocationElementsForMentorLesson";
import {getHighestPriorityMentorLesson} from "./priority";
import getAllocationElements from "./getAllocationElements";

interface AllocationParameters {
    mentorLessons: Map<MentorLessonID, ProposedMentorLessonAllocation>;
    unallocatedAllocationElements: Set<AllocationElement>;
}

export default function (project: Project): StudentAllocation[] {
    // TODO: move everything to formatDataForAutomaticAllocation and get rid of unused data returns (e.g. studentTeachers, ...)
    const {studentTeachers, unallocatedStudents, targetStudentsPerLesson, mentorLessons} = formatDataForAutomaticAllocation(project);
    const students = new Map<StudentID, Student>(project.students.map(s => [s.id, s]));

    const allocationElements = getAllocationElements(unallocatedStudents, project.studentGroups, studentTeachers);
    const unallocatedAllocationElements: Set<AllocationElement> = new Set<AllocationElement>(allocationElements);

    const getAllocatableAllocationElements = (ml: ProposedMentorLessonAllocation): AllocationElement[] => getAllocatableAllocationElementsForMentorLesson(ml, Array.from(unallocatedAllocationElements), mentorLessons);
    
    const canAllocateMoreStudentElements = (): boolean => {
        if (unallocatedAllocationElements.size == 0) {
            return false;
        }
        for (const elem of unallocatedAllocationElements) {
            const teachers = new Set<TeacherID>(elem.compatibleTeacherIDs);
            if (teachers.size == 0 || elem.studentIDs.length == 0) {
                continue;
            }

            const grade = students.get(elem.studentIDs[0])?.grade;
            if (!grade) {
                continue;
            }
            const targetStudents = (targetStudentsPerLesson.get(grade) ?? 0);

            for (const [,ml] of mentorLessons) {
                const size = mentorLessonAllocationSize(ml);
                if (ml.grade == grade && (size + elem.studentIDs.length) <= targetStudents && teachers.has(ml.teacherID)) {
                    return true;
                }
            }
        }
        return false;
    }

    while (canAllocateMoreStudentElements()) {
        const ml = getHighestPriorityMentorLesson(
            mentorLessons,
            getUnallocatedStudentsSize(unallocatedAllocationElements),
            targetStudentsPerLesson,
            ml => getAllocatableAllocationElements(ml).length
        );
        if (!ml) {
            break;
        }
        const allocatableAllocationElements: AllocationElement[] = getAllocatableAllocationElements(ml);
        const elem = allocatableAllocationElements.shift();
        if (!elem) {
            continue;
        }
        
        ml.allocatedAllocationElements.push(elem);
        unallocatedAllocationElements.delete(elem);
    }
    
    const original: AllocationParameters = {
        mentorLessons: mentorLessons,
        unallocatedAllocationElements: unallocatedAllocationElements
    }

    const optimised = optimiseAllocations(original, targetStudentsPerLesson);

    const originalVariance = getAllocationVariance(original);
    const optimisedVariance = getAllocationVariance(optimised);

    if (unallocatedAllocationElements.size == 0) {
        if (originalVariance < optimisedVariance) {
            console.info(`Auto alloc done: Taking initially calculated allocation due to its lower variance. (Initial variance: ${originalVariance}; Optimised variance: ${optimisedVariance}; 0 is best)`);
            return getAllocationsFromProposedMentorLessons(mentorLessons);
        } else {
            console.info(`Auto alloc done: Taking optimised allocation due to its lower variance. (Initial variance: ${originalVariance}; Optimised variance: ${optimisedVariance}; 0 is best)`);
            return getAllocationsFromProposedMentorLessons(optimised.mentorLessons);
        }
    }

    if (optimised.unallocatedAllocationElements.size == 0) {
        console.info(`Auto alloc done: Taking optimised allocation as everyone is allocated there but not in the initially calculated allocation. (Initial variance: ${originalVariance}; Optimised variance: ${optimisedVariance}; 0 is best)`);
        return getAllocationsFromProposedMentorLessons(optimised.mentorLessons);
    }

    const filledOriginal = forcefullyAssignAllocationElements(original, targetStudentsPerLesson);
    const filledOptimised = forcefullyAssignAllocationElements(optimised, targetStudentsPerLesson);

    const filledOriginalVariance = getAllocationVariance(filledOriginal);
    const filledOptimisedVariance = getAllocationVariance(filledOptimised);

    const fOrLeft = getUnallocatedStudentsSize(filledOriginal.unallocatedAllocationElements);
    const fOpLeft = getUnallocatedStudentsSize(filledOptimised.unallocatedAllocationElements);

    const statText = `(Initial: ${filledOriginalVariance} variance & ${fOrLeft} unallocated; Optimised: ${filledOptimisedVariance} variance & ${fOpLeft} unallocated)`;

    if (fOrLeft < fOpLeft) {
        console.info(`Auto alloc done: Taking filled version from the initially calculated allocation as it leaves less students unallocated. ${statText}`);
        return getAllocationsFromProposedMentorLessons(filledOriginal.mentorLessons);
    }
    if (fOrLeft > fOpLeft) {
        console.info(`Auto alloc done: Taking filled version from the optimised allocation as it leaves less students unallocated. ${statText}`);
        return getAllocationsFromProposedMentorLessons(filledOptimised.mentorLessons);
    }

    if (filledOriginalVariance < filledOptimisedVariance) {
        console.info(`Auto alloc done: Taking filled version from the initially calculated allocation due to its lower variance. ${statText}`);
        return getAllocationsFromProposedMentorLessons(filledOriginal.mentorLessons);
    }

    console.info(`Auto alloc done: Taking filled version from the optimised allocation due to its lower variance. ${statText}`);
    return getAllocationsFromProposedMentorLessons(filledOptimised.mentorLessons);
}


const getUnallocatedStudentsSize = (unalloc: Set<AllocationElement>) => unalloc.size == 0 ? 0 : Array.from(unalloc)
    .map(e => e.studentIDs.length)
    .reduce((prev, current) => prev + current);


let lowest = Infinity;

const getAllocationVariance = ({mentorLessons}: AllocationParameters): number => {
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

    const variancesSum = gradeVariances.length == 0 ? 0 : gradeVariances.reduce((prev, current) => prev + current);
    

    if (variancesSum < lowest) {
        console.log(`new lowest variance: ${variancesSum}`);
        lowest = variancesSum;
    }
    return variancesSum;
}

const optimiseAllocations = (
    original: AllocationParameters,
    targetStudents: Map<string, number>
): AllocationParameters => {
    const {mentorLessons, unallocatedAllocationElements} = structuredClone(original);

    const orderedLessons = Array
        .from(mentorLessons, ([,lesson]) => lesson)
        .sort((a, b) => mentorLessonAllocationSize(a) - mentorLessonAllocationSize(b));


    for (let lessonIndex = 0; lessonIndex < orderedLessons.length; lessonIndex++) {
        const lesson = orderedLessons[lessonIndex];
        const targetSize = targetStudents.get(lesson.grade) ?? 0;

        if (mentorLessonAllocationSize(lesson) >= targetSize) {
            continue;
        }

        for (let i = lessonIndex; i < orderedLessons.length; i++) {
            if (mentorLessonAllocationSize(lesson) >= targetSize) {
                break;
            }
            if (orderedLessons[i].grade != lesson.grade) {
                continue;
            }

            for (const allocated of orderedLessons[i].allocatedAllocationElements) {
                if (mentorLessonAllocationSize(lesson) >= targetSize) {
                    break;
                }

                if (allocated.compatibleTeacherIDs.findIndex(e => e == lesson.teacherID) == -1) {
                    continue;
                }

                lesson.allocatedAllocationElements.push(allocated);
                orderedLessons[i].allocatedAllocationElements = orderedLessons[i].allocatedAllocationElements.filter(elem => elem.id != allocated.id);
            }

            for (const elem of unallocatedAllocationElements) {
                if (mentorLessonAllocationSize(lesson) >= targetSize) {
                    break;
                }

                if (elem.compatibleTeacherIDs.findIndex(e => e == lesson.teacherID) == -1) {
                    continue;
                }

                lesson.allocatedAllocationElements.push(elem);
                unallocatedAllocationElements.delete(elem);
            }
        }
    }
    return {
        mentorLessons: mentorLessons,
        unallocatedAllocationElements: unallocatedAllocationElements
    }
}

const forcefullyAssignAllocationElements = (
    original: AllocationParameters,
    targetStudents: Map<string, number>
): AllocationParameters => {
    const {mentorLessons, unallocatedAllocationElements} = structuredClone(original);

    const toAllocate = getUnallocatedStudentsSize(unallocatedAllocationElements);

    for (let i = 0; i < toAllocate; i++) {

        for (const [,mentorLesson] of mentorLessons) {
            const maxSize = (targetStudents.get(mentorLesson.grade) ?? 0) + i;

            if (mentorLessonAllocationSize(mentorLesson) >= maxSize) {
                continue;
            }

            const elements = Array.from(unallocatedAllocationElements);
            if (!elements) {
                continue;
            }
            for (const elem of elements) {
                if (mentorLessonAllocationSize(mentorLesson) >= maxSize) {
                    break;
                }
                if (elem.compatibleTeacherIDs.findIndex(t => t == mentorLesson.teacherID) == -1) {
                    continue;
                }

                mentorLesson.allocatedAllocationElements.push(elem);
                unallocatedAllocationElements.delete(elem);
            }
        }
    }

    return {
        mentorLessons: mentorLessons,
        unallocatedAllocationElements: unallocatedAllocationElements
    }
}
