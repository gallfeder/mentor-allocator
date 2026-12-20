import {useMallocState} from "../../Contexts/Malloc/States/Hooks";
import {MallocState, StateProject} from "../../Contexts/Malloc/States/MallocState";
import {useParams} from "react-router-dom";
import {MentorLesson, ProjectId, Teacher} from "../../../shared/types";
import MentorLessonComp from "./MentorLesson/MentorLessonComp";
import CreateMentorLessonComp from "./MentorLesson/Create/CreateMentorLessonComp";

const ProjectComp = () => {

    const mallocState: MallocState = useMallocState();
    const { projectId, grade } = useParams();

    const stateProject: StateProject | undefined = mallocState.projects.get(projectId as ProjectId);

    const sortedMentorLessons: MentorLesson[] = Array.from(stateProject?.mentorLessons.values() ?? [])
            .filter((mentorLesson: MentorLesson): boolean => mentorLesson.grade === grade)
            .sort((a: MentorLesson, b: MentorLesson): number => {
                if (a.day !== b.day) {
                    return a.day < b.day ? -1 : 1;
                }

                if (a.lesson !== b.lesson) {
                    return a.lesson < b.lesson ? -1 : 1;
                }

                const aMentorTeacher: Teacher | undefined = stateProject?.teachers.get(a.teacherId);
                const bMentorTeacher: Teacher | undefined = stateProject?.teachers.get(b.teacherId);

                const aShorthand: string = (aMentorTeacher?.shorthand ?? "").trim();
                const bShorthand: string = (bMentorTeacher?.shorthand ?? "").trim();

                return aShorthand.localeCompare(bShorthand, undefined, { sensitivity: "base" });
            });

    console.table(
        sortedMentorLessons.map((m) => ({
            id: m.id,
            day: m.day,
            lesson: m.lesson,
            teacherId: m.teacherId,
            shorthand: stateProject?.teachers.get(m.teacherId)?.shorthand,
        }))
    );

    return (
        <div className="project scroller">
            <div className="mentor-lessons">
                {sortedMentorLessons.map((mentorLesson: MentorLesson) => {
                    return <MentorLessonComp key={mentorLesson.id} mentorLesson={mentorLesson}/>
                })}
                <CreateMentorLessonComp/>
            </div>
        </div>
    )

}

export default ProjectComp;