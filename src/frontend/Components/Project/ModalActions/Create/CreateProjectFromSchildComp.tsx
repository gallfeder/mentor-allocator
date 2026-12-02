import {useEffect, useImperativeHandle, useState} from "react";
import {ProjectId} from "../../../../../shared/types";
import {CreateProjectCompProps} from "./CreateProjectModalComp";
import {GetTranslatedSignature} from "../../../../Contexts/Language/LanguageContext";
import {useTranslation} from "../../../../Contexts/Language/Hooks";

const CreateProjectFromSchildComp = ({ setCanCreateProject, projectName, setProjectName, onCreated, ref }: CreateProjectCompProps) => {

    const getTranslated: GetTranslatedSignature = useTranslation();

    const [grade, setGrade] = useState<string>("");

    const [coursesSeparator, setCoursesSeparator] = useState<string>("");
    const [studentCoursesSeparator, setStudentCoursesSeparator] = useState<string>("");

    const [schildCoursesPath, setSchildCoursesPath] = useState<string>("");
    const [schildStudentCoursesPath, setSchildStudentCoursesPath] = useState<string>("");

    function createProject() {
        window.electronAPI.createProject(projectName, {
            type: "SchILD", parameters: {
                pathToCourses: schildCoursesPath,
                pathToStudentCourses: schildStudentCoursesPath,
                studentsGrade: grade,
                coursesSeparatorOverwrite : coursesSeparator.length === 0 ? undefined : coursesSeparator,
                studentCoursesSeparatorOverwrite: studentCoursesSeparator.length === 0 ? undefined : studentCoursesSeparator,
            }
        }).then((projectId: ProjectId | undefined) => {
            onCreated(projectId);
        });
    }

    useEffect(() => {
        setCanCreateProject(projectName.trim().length > 0 && grade.trim().length > 0 && schildCoursesPath.length > 0 && schildStudentCoursesPath.length > 0);
    }, [grade, projectName, schildCoursesPath, schildStudentCoursesPath, setCanCreateProject]);

    useImperativeHandle(ref, () => ({
        createProject
    }));

    async function getSchILDCoursesPath() {
        const path: string | undefined = await window.electronAPI.getFilePathFromUser("SchILD Courses");
        if (!path) {
            return;
        }

        setSchildCoursesPath(path);
    }

    async function getSchILDStudentCoursesPath() {
        const path: string | undefined = await window.electronAPI.getFilePathFromUser("SchILD Student Courses");
        if (!path) {
            return;
        }

        setSchildStudentCoursesPath(path);
    }

    return (
        <div className="schild-import-type">
            <div className="form-row import-option">
                <h3>{getTranslated("projects.name")}<span className="required-field">*</span></h3>
                <input value={projectName} onChange={(e) => setProjectName(e.currentTarget.value)}
                       className="input" type="text" placeholder={getTranslated("projects.name")}/>
            </div>

            <div className="form-row import-option">
                <h3>{getTranslated("projects.import.students_grade")}<span className="required-field">*</span></h3>
                <input value={grade} onChange={(e) => setGrade(e.currentTarget.value)}
                       className="input" type="text" placeholder={getTranslated("projects.import.students_grade")}/>
            </div>

            <div className="form-row path-import">
                <h3>{getTranslated("projects.courses")}<span className="required-field">*</span></h3>
                <button onClick={getSchILDCoursesPath} className="button normal">{getTranslated("actions.open_file")}</button>
                <p>{schildCoursesPath.length === 0 ? "" : `(${schildCoursesPath})`}</p>
            </div>

            <div className="form-row path-import">
                <h3>{getTranslated("projects.student_courses")}<span className="required-field">*</span></h3>
                <button onClick={getSchILDStudentCoursesPath} className="button normal">{getTranslated("actions.open_file")}</button>
                <p>{schildStudentCoursesPath.length === 0 ? "" : `(${schildStudentCoursesPath})`}</p>
            </div>

            <div className="form-row advanced-separator">
                <hr className="line"/>
                <p>{getTranslated("general.advanced")}</p>
                <hr className="line"/>
            </div>

            <div className="form-row import-option import-separators">
                <h3>{getTranslated("projects.import.separators.header")}</h3>
                <input value={coursesSeparator} onChange={(e) => setCoursesSeparator(e.currentTarget.value)}
                       className="input" type="text" placeholder={getTranslated("projects.import.separators.courses_separator")}/>
                <input value={studentCoursesSeparator} onChange={(e) => setStudentCoursesSeparator(e.currentTarget.value)}
                       className="input" type="text" placeholder={getTranslated("projects.import.separators.student_courses_separator")}/>
            </div>
        </div>
    )

}

export default CreateProjectFromSchildComp;