import {ProjectFileExportParameters} from "../../../shared/export";
import {Project, TeacherID} from "../../../shared/types";
import {isDirectory, queryUserForSaveFilePath} from "../../application/files";
import {StoredProject} from "../../shared/internal_types";
import {writeFile} from "node:fs";
import {shell} from "electron";
import path from "node:path";

export const exportProjectFile = async (project: Project, {destination, openFileLocation, leanExport}: ProjectFileExportParameters): Promise<boolean> => {
    if (!destination || destination.charAt(destination.length - 1) == "/") {
        destination = await queryUserForSaveFilePath(project.name + ".json")
    }
    if (destination && !/.json$/.test(destination)) {
        if (await isDirectory(destination)) {
            destination = path.join(destination, project.name + ".json");
        } else {
            destination += ".json";
        }
    }
    if (!destination) {
        return false;
    }
    const storable: StoredProject = {
        ...project,
        lastEdit: project.lastEdit.getTime()
    }
    if (leanExport) {
        storable.courses = project.courses.filter(c => c.students.length != 0);

        const usedTeachers = new Set<TeacherID>(project.courses.map(c => c.teacher));
        for (const mentorLesson of project.mentorLessons) {
            usedTeachers.add(mentorLesson.teacherId);
        }

        storable.teachers = project.teachers.filter(t => usedTeachers.has(t.id));
    }

    return new Promise<boolean>(resolve => {
        writeFile(destination, JSON.stringify(storable), err => {
            if (err) {
                console.error(`Encountered error while exporting project to file: ${err}`);
                resolve(false);
                return;
            }
            resolve(true);
            if (openFileLocation) {
                shell.showItemInFolder(destination);
            }
        })
    });
}