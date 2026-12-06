"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CommonSelect } from "@/components/common/common-select";
import { useCreateTask } from "@/hooks/tasks/use-create-task";
import { useGetProjects } from "@/hooks/projects/use-get-projects";
import { useGetProjectTeams } from "@/hooks/projects/use-get-project-teams";
import type {
  ApiTaskStatus,
  CreateTaskPayload,
  TaskAssigneeOption,
  TaskStatus,
} from "@/types/tasks.types";

interface CreateTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Locks the task to this project and hides the project selector. */
  projectId?: number;
  projectName?: string;
  /** Preselects a project in the selector while still allowing changes. */
  defaultProjectId?: number;
  defaultStatus?: TaskStatus;
}

const priorityOptions = [
  { label: "Low", value: "Low" },
  { label: "Medium", value: "Medium" },
  { label: "High", value: "High" },
  { label: "Critical", value: "Critical" },
] satisfies { label: string; value: CreateTaskPayload["priority"] }[];

const statusOptions = [
  { label: "Pending", value: "Pending" },
  { label: "In Progress", value: "In Progress" },
  { label: "In Review", value: "In Review" },
  { label: "Completed", value: "Completed" },
] satisfies { label: string; value: ApiTaskStatus }[];

const apiStatusByTaskStatus: Record<TaskStatus, ApiTaskStatus> = {
  todo: "Pending",
  "in-progress": "In Progress",
  "in-review": "In Review",
  completed: "Completed",
};

const fieldClassName =
  "h-10 rounded-lg border-gray-200 bg-white shadow-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10";

export function CreateTaskDialog({
  open,
  onOpenChange,
  projectId,
  projectName,
  defaultProjectId,
  defaultStatus = "todo",
}: CreateTaskDialogProps) {
  const { mutate, isPending } = useCreateTask();
  const initialProjectId = projectId ?? defaultProjectId;
  const [projectIdValue, setProjectIdValue] = useState(
    initialProjectId ? String(initialProjectId) : ""
  );
  const {
    data: projectsData,
    isPending: areProjectsLoading,
    error: projectsError,
  } = useGetProjects({ per_page: 100 });
  const projectLoadError =
    projectsError?.message ??
    (projectsData?.success === false
      ? projectsData.message || "Failed to fetch projects"
      : "");
  const selectedProjectId = Number(projectId ?? projectIdValue);
  const hasSelectedProject =
    Number.isInteger(selectedProjectId) && selectedProjectId > 0;
  const {
    data: projectTeams = [],
    isPending: areMembersLoading,
    error: membersError,
  } = useGetProjectTeams(selectedProjectId);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] =
    useState<CreateTaskPayload["priority"]>("Medium");
  const [status, setStatus] = useState<ApiTaskStatus>(
    apiStatusByTaskStatus[defaultStatus]
  );
  const [assignedTo, setAssignedTo] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [formError, setFormError] = useState("");
  const projectOptions = useMemo(
    () =>
      (projectsData?.data?.data ?? []).map((project) => ({
        label: project.name,
        value: String(project.id),
      })),
    [projectsData]
  );
  const memberOptions = useMemo(
    () =>
      projectTeams
        .flatMap((team) => team.members)
        .reduce<TaskAssigneeOption[]>((members, member) => {
          if (!members.some(({ id }) => id === member.id)) {
            members.push({ id: member.id, name: member.name });
          }
          return members;
        }, [])
        .sort((first, second) => first.name.localeCompare(second.name)),
    [projectTeams]
  );
  const assigneeOptions = [
    { label: "Unassigned", value: "unassigned" },
    ...memberOptions.map((assignee) => ({
      label: assignee.name,
      value: String(assignee.id),
    })),
  ];
  const handleProjectChange = (value: string) => {
    setProjectIdValue(value);
    setAssignedTo("");
  };

  const resetForm = () => {
    setProjectIdValue(initialProjectId ? String(initialProjectId) : "");
    setName("");
    setDescription("");
    setPriority("Medium");
    setStatus(apiStatusByTaskStatus[defaultStatus]);
    setAssignedTo("");
    setDueDate("");
    setFormError("");
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending) return;
    if (nextOpen) {
      setProjectIdValue(initialProjectId ? String(initialProjectId) : "");
      setStatus(apiStatusByTaskStatus[defaultStatus]);
      setFormError("");
    } else {
      resetForm();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedProjectId = Number(projectId ?? projectIdValue);
    const parsedAssignee = assignedTo ? Number(assignedTo) : undefined;

    if (!name.trim()) {
      setFormError("Task name is required.");
      return;
    }
    if (!Number.isInteger(parsedProjectId) || parsedProjectId <= 0) {
      setFormError("Select a project.");
      return;
    }
    if (
      parsedAssignee !== undefined &&
      (!Number.isInteger(parsedAssignee) ||
        parsedAssignee <= 0 ||
        !memberOptions.some(({ id }) => id === parsedAssignee))
    ) {
      setFormError("Choose an assignee from this project.");
      return;
    }

    const payload: CreateTaskPayload = {
      project_id: parsedProjectId,
      name: name.trim(),
      priority,
      status,
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(parsedAssignee !== undefined ? { assigned_to: parsedAssignee } : {}),
      ...(dueDate ? { due_date: dueDate } : {}),
    };

    mutate(payload, {
      onSuccess: () => handleOpenChange(false),
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Task</DialogTitle>
          <DialogDescription>
            Add a task to a project. Fields marked required must be filled in.
          </DialogDescription>
        </DialogHeader>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          {projectId !== undefined ? (
            <p className="text-sm text-gray-600">
              Project:{" "}
              {projectName ??
                projectOptions.find(
                  (project) => project.value === String(projectId)
                )?.label ??
                (areProjectsLoading
                  ? "Loading project..."
                  : "Project unavailable")}
            </p>
          ) : (
            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              <span>Project <span className="text-destructive">*</span></span>
              <CommonSelect
                options={projectOptions}
                value={projectIdValue}
                onValueChange={handleProjectChange}
                disabled={
                  areProjectsLoading ||
                  Boolean(projectLoadError) ||
                  projectOptions.length === 0
                }
                placeholder={
                  areProjectsLoading
                    ? "Loading projects..."
                    : projectLoadError
                      ? "Unable to load projects"
                      : projectOptions.length === 0
                        ? "No projects available"
                        : "Choose a project"
                }
                triggerClassName="h-10! w-full rounded-lg"
              />
              {projectLoadError && (
                <span role="alert" className="text-xs font-normal text-destructive">
                  {projectLoadError}
                </span>
              )}
              {!areProjectsLoading &&
                !projectLoadError &&
                projectOptions.length === 0 && (
                  <span className="text-xs font-normal text-gray-500">
                    No projects are available yet.
                  </span>
                )}
            </label>
          )}

          <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              <span> Task name <span className="text-destructive">*</span></span>
            <Input
              required
              maxLength={255}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={fieldClassName}
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
            Description
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-24 rounded-lg border-gray-200 shadow-none"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              <span>Priority <span className="text-destructive">*</span></span>
              <CommonSelect
                options={priorityOptions}
                value={priority}
                onValueChange={(value) => {
                  if (isPriority(value)) setPriority(value);
                }}
                triggerClassName="h-10! w-full rounded-lg"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              Status
              <CommonSelect
                options={statusOptions}
                value={status}
                onValueChange={(value) => {
                  if (isApiTaskStatus(value)) setStatus(value);
                }}
                triggerClassName="h-10! w-full rounded-lg"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              Assign to project member
              <CommonSelect
                options={assigneeOptions}
                value={assignedTo || "unassigned"}
                onValueChange={(value) =>
                  setAssignedTo(value === "unassigned" ? "" : value)
                }
                disabled={
                  !hasSelectedProject ||
                  areMembersLoading ||
                  Boolean(membersError) ||
                  memberOptions.length === 0
                }
                placeholder={
                  !hasSelectedProject
                    ? "Select a project first"
                    : areMembersLoading
                      ? "Loading members..."
                      : membersError
                        ? "Unable to load members"
                        : memberOptions.length === 0
                          ? "No members available"
                          : "Choose a team member"
                }
                triggerClassName="h-10! w-full rounded-lg"
              />
              {hasSelectedProject && membersError && (
                <span role="alert" className="text-xs font-normal text-destructive">
                  {membersError.message}
                </span>
              )}
              {hasSelectedProject &&
                !areMembersLoading &&
                !membersError &&
                memberOptions.length === 0 && (
                  <span className="text-xs font-normal text-gray-500">
                    No members are assigned to this project yet.
                  </span>
                )}
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              Due date
              <Input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className={fieldClassName}
              />
            </label>
          </div>

          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create Task"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function isPriority(
  value: string
): value is CreateTaskPayload["priority"] {
  return (
    value === "Low" ||
    value === "Medium" ||
    value === "High" ||
    value === "Critical"
  );
}

function isApiTaskStatus(value: string): value is ApiTaskStatus {
  return (
    value === "Pending" ||
    value === "In Progress" ||
    value === "In Review" ||
    value === "Completed"
  );
}
