"use client";

import { useMemo, useState } from "react";
import { Filter, Plus, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CommonSelect } from "@/components/common/common-select";
import { Button } from "@/components/ui/button";
import { CreateTaskDialog } from "@/components/common/tasks/create-task-dialog";
import { useGetProjects } from "@/hooks/projects/use-get-projects";
import { useGetTasks } from "@/hooks/tasks/use-get-tasks";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface TaskFilterValues {
  projectId: string;
  status: string;
  priority: string;
  assignedTo: string;
  dueDate: string;
  overdue: string;
}

interface TasksHeaderProps {
  values: TaskFilterValues;
  search: string;
  onChange: (key: keyof TaskFilterValues, value: string) => void;
  onSearchChange: (value: string) => void;
  onApply: () => boolean;
  onReset: () => void;
  canCreateTask: boolean;
}

const statusOptions = [
  { label: "All statuses", value: "all" },
  { label: "Pending", value: "Pending" },
  { label: "In Progress", value: "In Progress" },
  { label: "In Review", value: "In Review" },
  { label: "Completed", value: "Completed" },
];

const priorityOptions = [
  { label: "All priorities", value: "all" },
  { label: "Low", value: "Low" },
  { label: "Medium", value: "Medium" },
  { label: "High", value: "High" },
  { label: "Critical", value: "Critical" },
];

const overdueOptions = [
  { label: "Any due date", value: "all" },
  { label: "Overdue", value: "1" },
  { label: "Not overdue", value: "0" },
];

const TasksHeader = ({
  values,
  search,
  onChange,
  onSearchChange,
  onApply,
  onReset,
  canCreateTask,
}: TasksHeaderProps) => {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const {
    data: projectsData,
    isPending: areProjectsLoading,
    error: projectsError,
  } = useGetProjects({ per_page: 100 });
  const {
    data: tasks = [],
    isPending: areTasksLoading,
    error: tasksError,
  } = useGetTasks();
  const projectOptions = useMemo(
    () => [
      { label: "All projects", value: "all" },
      ...(projectsData?.data?.data ?? []).map((project) => ({
        label: project.name,
        value: String(project.id),
      })),
    ],
    [projectsData]
  );
  const assigneeOptions = useMemo(() => {
    const assignees = new Map<string, string>();
    for (const task of tasks) {
      for (const assignee of task.assignees) {
        if (!assignees.has(assignee.id)) {
          assignees.set(assignee.id, assignee.name);
        }
      }
    }

    return [
      { label: "All assignees", value: "all" },
      ...Array.from(assignees, ([id, name]) => ({
        label: name,
        value: id,
      })).sort((first, second) => first.label.localeCompare(second.label)),
    ];
  }, [tasks]);
  const projectLoadError =
    projectsError?.message ??
    (projectsData?.success === false
      ? projectsData.message || "Failed to fetch projects"
      : "");
  const selectedProjectId = Number(values.projectId);
  const projectId =
    Number.isInteger(selectedProjectId) && selectedProjectId > 0
      ? selectedProjectId
      : undefined;
  const activeFilterCount = [
    values.projectId,
    values.status !== "all",
    values.priority !== "all",
    values.assignedTo,
    values.dueDate,
    values.overdue !== "all",
  ].filter(Boolean).length;

  const applyFilters = () => {
    if (onApply()) setFiltersOpen(false);
  };

  const resetFilters = () => {
    onReset();
    setFiltersOpen(false);
  };

  return (
    <>
      <header className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 sm:gap-3">
          <div className="relative w-full sm:max-w-xs md:max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-neutral-900" />
            <Input
              type="search"
              placeholder="Search tasks..."
              aria-label="Search tasks"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              className="h-10! w-full rounded-[100px] border border-bg-label sm:border-0 bg-white sm:bg-secondary-50 pl-11 text-sm sm:text-base"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="relative shrink-0 rounded-full h-10 w-10 cursor-pointer"
            aria-label="Open task filters"
            onClick={() => setFiltersOpen(true)}
          >
            <Filter aria-hidden="true" size={18} />
            {activeFilterCount > 0 && (
              <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-white font-medium">
                {activeFilterCount}
              </span>
            )}
          </Button>
        </div>

        {canCreateTask && (
          <Button
            type="button"
            variant="default"
            size="default"
            className="w-full sm:w-auto shrink-0 rounded-3xl justify-center cursor-pointer"
            onClick={() => setCreateTaskOpen(true)}
          >
            Create Task
            <Plus size={18} />
          </Button>
        )}
      </header>

      {canCreateTask && (
        <CreateTaskDialog
          open={createTaskOpen}
          onOpenChange={setCreateTaskOpen}
          defaultProjectId={projectId}
        />
      )}

      <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}>
        <DialogContent
          showCloseButton={false}
          className="fixed inset-y-0 right-0 left-auto top-0 h-dvh w-full max-w-full sm:max-w-md translate-x-0 translate-y-0 gap-0 overflow-y-auto rounded-none p-0 data-open:animate-in data-open:slide-in-from-right data-closed:animate-out data-closed:slide-out-to-right flex flex-col"
        >
          <DialogHeader className="border-b border-gray-100 px-6 py-5 text-left">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <DialogTitle className="text-lg font-semibold text-gray-900">
                  Filter tasks
                </DialogTitle>
                <DialogDescription className="text-sm text-gray-500">
                  Narrow your list using one or more criteria.
                </DialogDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Close filters"
                onClick={() => setFiltersOpen(false)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
          </DialogHeader>

          <div className="flex flex-1 flex-col gap-5 px-6 py-6">
            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              Project
              <CommonSelect
                options={projectOptions}
                value={values.projectId || "all"}
                onValueChange={(value) => {
                  const projectValue = value === "all" ? "" : value;
                  if (projectValue !== values.projectId) {
                    onChange("assignedTo", "");
                  }
                  onChange("projectId", projectValue);
                }}
                disabled={
                  areProjectsLoading ||
                  Boolean(projectLoadError) ||
                  projectOptions.length <= 1
                }
                placeholder={
                  areProjectsLoading
                    ? "Loading projects..."
                    : projectLoadError
                      ? "Unable to load projects"
                      : "All projects"
                }
                triggerClassName="w-full rounded-lg"
              />
              {projectLoadError && (
                <span role="alert" className="text-xs font-normal text-destructive">
                  {projectLoadError}
                </span>
              )}
              {!areProjectsLoading &&
                !projectLoadError &&
                projectOptions.length <= 1 && (
                  <span className="text-xs font-normal text-gray-500">
                    No projects are available.
                  </span>
                )}
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              Status
              <CommonSelect
                options={statusOptions}
                placeholder="All statuses"
                value={values.status}
                onValueChange={(value) => onChange("status", value)}
                triggerClassName="w-full rounded-lg"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              Priority
              <CommonSelect
                options={priorityOptions}
                placeholder="All priorities"
                value={values.priority}
                onValueChange={(value) => onChange("priority", value)}
                triggerClassName="w-full rounded-lg"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              Assignee
              <CommonSelect
                options={assigneeOptions}
                value={values.assignedTo || "all"}
                onValueChange={(value) =>
                  onChange("assignedTo", value === "all" ? "" : value)
                }
                disabled={
                  areTasksLoading ||
                  Boolean(tasksError) ||
                  assigneeOptions.length <= 1
                }
                placeholder={
                  areTasksLoading
                    ? "Loading assignees..."
                    : tasksError
                      ? "Unable to load assignees"
                      : "All assignees"
                }
                triggerClassName="w-full rounded-lg"
              />
              {tasksError && (
                <span role="alert" className="text-xs font-normal text-destructive">
                  {tasksError.message}
                </span>
              )}
              {!areTasksLoading &&
                !tasksError &&
                assigneeOptions.length <= 1 && (
                  <span className="text-xs font-normal text-gray-500">
                    No assignees are available.
                  </span>
                )}
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              Due date
              <Input
                type="date"
                value={values.dueDate}
                onChange={(event) => onChange("dueDate", event.target.value)}
                className="h-10 rounded-lg"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              Overdue
              <CommonSelect
                options={overdueOptions}
                placeholder="Any due date"
                value={values.overdue}
                onValueChange={(value) => onChange("overdue", value)}
                triggerClassName="w-full rounded-lg"
              />
            </label>
          </div>

          <div className="sticky bottom-0 mt-auto flex gap-3 border-t border-gray-100 bg-white p-4 sm:p-6">
            <Button
              type="button"
              variant="outline"
              className="flex-1 rounded-lg cursor-pointer"
              onClick={resetFilters}
            >
              Reset
            </Button>
            <Button
              type="button"
              className="flex-1 rounded-lg cursor-pointer"
              onClick={applyFilters}
            >
              Apply filters
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TasksHeader;
