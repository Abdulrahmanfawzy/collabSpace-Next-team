"use server";

import {
  assignTask,
  createTask,
  deleteTask,
  getAllTasks,
  getProjectKanban,
  getTasks,
  updateTask,
  updateTaskStatus,
} from "@/api/tasks.api";
import type {
  CreateTaskPayload,
  TaskFilters,
  TaskStatus,
  UpdateTaskAssignmentPayload,
  UpdateTaskPayload,
} from "@/types/tasks.types";
// -----------------------tasks with filter-------------------------------
export async function getTasksAction(filters: TaskFilters = {}) {
  return getTasks(filters);
}

export async function getAllTasksAction(
  filters: Omit<TaskFilters, "page" | "per_page">
) {
  return getAllTasks(filters);
}

// -----------------------kanban board -------------------------------
export async function getProjectKanbanAction(projectId: number) {
  return getProjectKanban(projectId);
}

export async function updateTaskStatusAction(
  taskId: string,
  status: TaskStatus
) {
  return updateTaskStatus(taskId, status);
}

export async function createTaskAction(payload: CreateTaskPayload) {
  return createTask(payload);
}

export async function updateTaskAction(
  taskId: string,
  payload: UpdateTaskPayload
) {
  return updateTask(taskId, payload);
}

export async function assignTaskAction(
  taskId: string,
  payload: UpdateTaskAssignmentPayload
) {
  return assignTask(taskId, payload);
}

export async function deleteTaskAction(taskId: string) {
  return deleteTask(taskId);
}