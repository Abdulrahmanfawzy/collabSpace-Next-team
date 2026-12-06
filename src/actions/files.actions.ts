"use server";

import {
  deleteProjectFile,
  getAllProjectFiles,
  getProjectFiles,
  uploadProjectFile,
} from "@/api/files.api";

export async function getAllProjectFilesAction(projectId: number) {
  return getAllProjectFiles(projectId);
}

export async function getProjectFilesAction(projectId: number, page: number) {
  return getProjectFiles(projectId, page);
}

export async function uploadProjectFileAction(
  projectId: number,
  formData: FormData
) {
  return uploadProjectFile(projectId, formData);
}

export async function deleteProjectFileAction(fileId: number) {
  return deleteProjectFile(fileId);
}