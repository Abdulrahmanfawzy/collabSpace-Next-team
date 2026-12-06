"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import {
  CalendarDays,
  Archive,
  Download,
  File as FileIcon,
  FileSpreadsheet,
  FileText,
  Flag,
  FolderPlus,
  Image as ImageIcon,
  LoaderCircle,
  Pencil,
  Plus,
  Presentation,
  Upload,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateProject } from "@/hooks/projects/use-create-project";
import { useAssignProjectTeams } from "@/hooks/projects/use-assign-project-teams";
import { useDeleteProjectTeam } from "@/hooks/projects/use-delete-project-team";
import { useUpdateProject } from "@/hooks/projects/use-update-project";
import { useGetAllProjectFiles } from "@/hooks/files/use-get-all-project-files";
import { useUploadProjectFile } from "@/hooks/files/use-upload-project-file";
import { useGetTeams } from "@/hooks/teams/use-get-teams";
import {
  createProjectSchema,
  type CreateProjectFormValues,
} from "@/schemas/projects/create-project.schema";
import type {
  CreateProjectPayload,
  Project,
  ProjectTeam,
  UpdateProjectPayload,
} from "@/types/project";
import { MAX_PROJECT_FILE_SIZE_BYTES } from "@/types/files.types";
import { useProjectPermissions } from "./use-project-permissions";

const fieldClassName =
  "h-11 rounded-lg border-gray-200 bg-white px-3 text-sm shadow-none placeholder:text-gray-400 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return <p className="mt-1.5 text-xs text-destructive">{message}</p>;
}

interface CreateProjectDialogProps {
  trigger: ReactNode;
  project?: Project;
}

export function CreateProjectDialog({
  trigger,
  project,
}: CreateProjectDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedTeams, setSelectedTeams] = useState<ProjectTeam[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [attachmentError, setAttachmentError] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");
  const [isUploadingAttachments, setIsUploadingAttachments] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [teamPage, setTeamPage] = useState(1);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const submitLockRef = useRef(false);
  const queryClient = useQueryClient();
  const {
    canCreateProject,
    canEditProject,
    canAssignProjectMember,
  } = useProjectPermissions();
  const {
    data: teamsResponse,
    isPending: areTeamsLoading,
    isPlaceholderData: isTeamsPlaceholderData,
    error: teamsError,
    refetch: refetchTeams,
  } = useGetTeams(
    { page: teamPage, per_page: 15 },
    { enabled: open && canAssignProjectMember }
  );
  const availableTeams = teamsResponse?.data.data ?? [];
  const teamPagination = teamsResponse?.data.meta;
  const teamIds = selectedTeams.map((team) => team.id);
  const {
    data: existingProjectFiles = [],
    isPending: areProjectFilesLoading,
    error: projectFilesError,
    refetch: refetchProjectFiles,
  } = useGetAllProjectFiles(project?.id ?? 0, open && Boolean(project));
  const {
    mutateAsync: createProjectAsync,
    isPending: isCreating,
  } = useCreateProject();
  const {
    mutateAsync: updateProjectAsync,
    isPending: isUpdating,
  } = useUpdateProject();
  const {
    mutateAsync: assignProjectTeamsAsync,
    isPending: isAssigningTeams,
  } = useAssignProjectTeams();
  const { mutate: deleteProjectTeam, isPending: isDeletingTeam } =
    useDeleteProjectTeam();
  const { mutateAsync: uploadProjectFile } = useUploadProjectFile();
  const isPending =
    isCreating ||
    isUpdating ||
    isAssigningTeams ||
    isDeletingTeam ||
    isUploadingAttachments ||
    isSaving;

  const form = useForm<CreateProjectFormValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: "",
      description: "",
      start_date: "",
      deadline: "",
      status: "Planning",
      priority: "Medium",
    },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending) return;
    setOpen(nextOpen);
    if (nextOpen && project) {
      setSelectedFiles([]);
      setAttachmentError("");
      setSubmissionError("");
      setSelectedTeams(project.teams);
      setTeamPage(1);
      form.reset({
        name: project.name,
        description: project.description ?? "",
        start_date: project.start_date,
        deadline: project.deadline,
        status: project.status,
        priority: project.priority,
      });
    } else if (nextOpen) {
      setSelectedTeams([]);
      setSelectedFiles([]);
      setAttachmentError("");
      setSubmissionError("");
      setTeamPage(1);
    } else if (!nextOpen) {
      form.reset();
      setSelectedTeams([]);
      setSelectedFiles([]);
      setAttachmentError("");
      setSubmissionError("");
      setUploadStatus("");
      setTeamPage(1);
    }
  };

  const handleTeamSelection = (team: ProjectTeam, selected: boolean) => {
    setSelectedTeams((current) => {
      if (!selected) {
        return current.filter(({ id }) => id !== team.id);
      }
      if (current.some(({ id }) => id === team.id)) {
        return current;
      }
      return [...current, team];
    });
  };

  const handleAttachmentSelection = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    const validFiles: File[] = [];
    const errors: string[] = [];

    for (const file of files) {
      if (file.size === 0) {
        errors.push(`${file.name} is empty.`);
      } else if (file.size > MAX_PROJECT_FILE_SIZE_BYTES) {
        errors.push(`${file.name} exceeds the 20 MB file size limit.`);
      } else {
        validFiles.push(file);
      }
    }

    setSelectedFiles((current) => {
      const currentKeys = new Set(current.map(getLocalFileKey));
      const additions: File[] = [];
      for (const file of validFiles) {
        const key = getLocalFileKey(file);
        if (!currentKeys.has(key)) {
          currentKeys.add(key);
          additions.push(file);
        }
      }
      return [...current, ...additions];
    });
    setAttachmentError(errors.join(" "));
  };

  const uploadSelectedFiles = async (projectId: number) => {
    const files = selectedFiles;
    if (files.length === 0) return [];

    setIsUploadingAttachments(true);
    setAttachmentError("");
    const failedFiles: File[] = [];
    const errors: string[] = [];

    try {
      for (const [index, file] of files.entries()) {
        setUploadStatus(
          `Uploading attachment ${index + 1} of ${files.length}: ${file.name}`
        );
        const formData = new FormData();
        formData.append("file", file, file.name);

        try {
          await uploadProjectFile({ projectId, formData });
        } catch (error) {
          failedFiles.push(file);
          errors.push(
            `${file.name}: ${
              error instanceof Error ? error.message : "Upload failed."
            }`
          );
        }
      }
    } finally {
      setIsUploadingAttachments(false);
      setUploadStatus("");
    }

    setSelectedFiles(failedFiles);
    setAttachmentError(errors.join(" "));
    return failedFiles;
  };

  const closeAndReset = () => {
    form.reset();
    setSelectedTeams([]);
    setSelectedFiles([]);
    setAttachmentError("");
    setSubmissionError("");
    setUploadStatus("");
    setTeamPage(1);
    setOpen(false);
  };

  const handleSubmit = async (values: CreateProjectFormValues) => {
    if (submitLockRef.current) return;
    submitLockRef.current = true;
    setIsSaving(true);
    setSubmissionError("");

    try {
      if (project) {
        if (!canEditProject) return;
        const payload: UpdateProjectPayload = values;

        await updateProjectAsync({ id: project.id, payload });
        let teamAssignmentError = "";
        if (canAssignProjectMember && teamIds.length > 0) {
          try {
            await assignProjectTeamsAsync({
              projectId: project.id,
              payload: { team_ids: teamIds },
            });
          } catch (error) {
            teamAssignmentError =
              error instanceof Error
                ? error.message
                : "Failed to update project teams.";
          }
        }

        const failedFiles = await uploadSelectedFiles(project.id);
        if (teamAssignmentError) {
          setSubmissionError(
            `Project details were saved, but team assignment failed: ${teamAssignmentError}`
          );
        }
        if (failedFiles.length > 0 || teamAssignmentError) return;

        closeAndReset();
        return;
      }

      if (!canCreateProject) return;

      const payload: CreateProjectPayload = {
        ...values,
        teams: [],
        members: [],
      };

      const response = await createProjectAsync(payload);
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      let teamAssignmentError = "";
      if (canAssignProjectMember && teamIds.length > 0) {
        try {
          await assignProjectTeamsAsync({
            projectId: response.data.id,
            payload: { team_ids: teamIds },
          });
        } catch (error) {
          teamAssignmentError =
            error instanceof Error
              ? error.message
              : "Failed to assign teams to the project.";
        }
      }

      const failedFiles = await uploadSelectedFiles(response.data.id);
      if (teamAssignmentError || failedFiles.length > 0) {
        const messages = [
          teamAssignmentError &&
            `Team assignment failed: ${teamAssignmentError}`,
          failedFiles.length > 0 &&
            `Some files could not be uploaded: ${failedFiles
              .map((file) => file.name)
              .join(", ")}. Reopen the project and select them again to retry.`,
        ].filter(Boolean);
        toast.error(`Project created. ${messages.join(" ")}`);
      }
      closeAndReset();
    } catch (error) {
      if (error instanceof Error) {
        setSubmissionError(error.message);
      } else {
        throw error;
      }
    } finally {
      submitLockRef.current = false;
      setIsSaving(false);
    }
  };

  if (
    (project && !canEditProject) ||
    (!project && !canCreateProject)
  ) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>

      <DialogContent className="max-h-[min(90vh,820px)] gap-0 overflow-y-auto rounded-2xl border-0 p-0 shadow-2xl sm:max-w-[640px]">
        <DialogHeader className="border-b border-gray-100 px-6 py-5 text-left sm:px-7">
          <div className="flex items-start gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {project ? (
                <Pencil aria-hidden="true" size={20} />
              ) : (
                <FolderPlus aria-hidden="true" size={21} />
              )}
            </div>
            <div className="space-y-1.5">
              <DialogTitle className="text-xl font-semibold tracking-tight text-gray-900">
                {project ? "Edit project" : "Create a new project"}
              </DialogTitle>
              <DialogDescription className="text-sm leading-5 text-gray-500">
                {project
                  ? "Update the project details, timeline, and priority."
                  : "Set up the project details, timeline, and priorities to get your team started."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="space-y-6 px-6 py-6 sm:px-7"
        >
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Basic information
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Add a clear name and a short description.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="project-name"
                className="text-sm font-medium text-gray-700"
              >
                Project name <span className="text-destructive">*</span>
              </label>
              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <>
                    <Input
                      {...field}
                      id="project-name"
                      autoFocus
                      placeholder="e.g. Website redesign"
                      maxLength={120}
                      disabled={isPending}
                      aria-invalid={fieldState.invalid}
                      className={fieldClassName}
                    />
                    <FieldError message={fieldState.error?.message} />
                  </>
                )}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="project-description"
                className="text-sm font-medium text-gray-700"
              >
                Description <span className="text-destructive">*</span>
              </label>
              <Controller
                control={form.control}
                name="description"
                render={({ field, fieldState }) => (
                  <>
                    <Textarea
                      {...field}
                      id="project-description"
                      placeholder="What is this project about? Include its goals and expected outcomes."
                      disabled={isPending}
                      aria-invalid={fieldState.invalid}
                      className="min-h-28 resize-y rounded-lg border-gray-200 bg-white px-3 py-2.5 text-sm shadow-none placeholder:text-gray-400 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10"
                    />
                    <FieldError message={fieldState.error?.message} />
                  </>
                )}
              />
            </div>
          </section>

          <section className="space-y-4 border-t border-gray-100 pt-5">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Timeline and planning
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Choose dates and define the initial project state.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="start_date"
                render={({ field, fieldState }) => (
                  <div className="space-y-2">
                    <label
                      htmlFor="project-start-date"
                      className="flex items-center gap-2 text-sm font-medium text-gray-700"
                    >
                      <CalendarDays size={15} className="text-gray-400" />
                      Start date <span className="text-destructive">*</span>
                    </label>
                    <Input
                      {...field}
                      id="project-start-date"
                      type="date"
                      disabled={isPending}
                      aria-invalid={fieldState.invalid}
                      className={fieldClassName}
                    />
                    <FieldError message={fieldState.error?.message} />
                  </div>
                )}
              />

              <Controller
                control={form.control}
                name="deadline"
                render={({ field, fieldState }) => (
                  <div className="space-y-2">
                    <label
                      htmlFor="project-deadline"
                      className="flex items-center gap-2 text-sm font-medium text-gray-700"
                    >
                      <CalendarDays size={15} className="text-gray-400" />
                      Deadline <span className="text-destructive">*</span>
                    </label>
                    <Input
                      {...field}
                      id="project-deadline"
                      type="date"
                      min={form.watch("start_date") || undefined}
                      disabled={isPending}
                      aria-invalid={fieldState.invalid}
                      className={fieldClassName}
                    />
                    <FieldError message={fieldState.error?.message} />
                  </div>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="status"
                render={({ field, fieldState }) => (
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      Project status
                    </label>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isPending}
                    >
                      <SelectTrigger
                        aria-invalid={fieldState.invalid}
                        className={fieldClassName}
                      >
                        <SelectValue placeholder="Choose a status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Planning">Planning</SelectItem>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="On Hold">On Hold</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                        <SelectItem value="Cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                    <FieldError message={fieldState.error?.message} />
                  </div>
                )}
              />

              <Controller
                control={form.control}
                name="priority"
                render={({ field, fieldState }) => (
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Flag size={15} className="text-gray-400" />
                      Priority
                    </label>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isPending}
                    >
                      <SelectTrigger
                        aria-invalid={fieldState.invalid}
                        className={fieldClassName}
                      >
                        <SelectValue placeholder="Choose a priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                    <FieldError message={fieldState.error?.message} />
                  </div>
                )}
              />
            </div>
          </section>

          <section className="space-y-4 border-t border-gray-100 pt-5">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Attachments
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Attach files to this project. Files must be 20 MB or smaller.
              </p>
            </div>

            {project && (
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Existing attachments
                </h4>
                {areProjectFilesLoading ? (
                  <p role="status" className="text-sm text-gray-500">
                    Loading existing attachments...
                  </p>
                ) : projectFilesError ? (
                  <div className="flex items-center justify-between gap-3">
                    <p role="alert" className="text-sm text-destructive">
                      Failed to load attachments: {projectFilesError.message}
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void refetchProjectFiles()}
                    >
                      Retry
                    </Button>
                  </div>
                ) : existingProjectFiles.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No files are attached to this project.
                  </p>
                ) : (
                  <ul className="divide-y rounded-lg border border-gray-200 px-3">
                    {existingProjectFiles.map((file) => {
                      const Icon = getFileTypeIcon(file.name, file.mimeType);
                      return (
                        <li
                          key={file.id}
                          className="flex min-w-0 items-center gap-3 py-3"
                        >
                          <Icon
                            aria-hidden="true"
                            className="shrink-0 text-gray-400"
                            size={18}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-gray-800">
                              {file.name}
                            </span>
                            <span className="block text-xs text-gray-500">
                              {[getFileFormat(file.name, file.mimeType), file.size]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          </span>
                          {file.downloadUrl ? (
                            <a
                              href={file.downloadUrl}
                              download={file.name}
                              aria-label={`Download ${file.name}`}
                              className="flex size-9 shrink-0 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-primary/10 hover:text-primary"
                            >
                              <Download aria-hidden="true" size={17} />
                            </a>
                          ) : (
                            <span
                              title="Download unavailable"
                              aria-label={`Download unavailable for ${file.name}`}
                              className="flex size-9 shrink-0 items-center justify-center text-gray-400"
                            >
                              <Download aria-hidden="true" size={17} />
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
                <p className="text-xs text-amber-700">
                  Existing files are preserved. Detaching files is unavailable
                  because the backend currently only supports permanent
                  deletion.
                </p>
              </div>
            )}

            <div className="space-y-3">
              <input
                ref={attachmentInputRef}
                type="file"
                multiple
                className="sr-only"
                aria-label="Select project attachments"
                onChange={handleAttachmentSelection}
                disabled={
                  isPending ||
                  (project ? !canEditProject : !canCreateProject)
                }
              />
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                onClick={() => attachmentInputRef.current?.click()}
                disabled={
                  isPending ||
                  (project ? !canEditProject : !canCreateProject)
                }
              >
                <Upload aria-hidden="true" size={16} />
                Add files
              </Button>

              {selectedFiles.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    New attachments
                  </h4>
                  <ul className="divide-y rounded-lg border border-gray-200 px-3">
                    {selectedFiles.map((file) => {
                      const Icon = getFileTypeIcon(file.name, file.type);
                      return (
                        <li
                          key={getLocalFileKey(file)}
                          className="flex min-w-0 items-center gap-3 py-3"
                        >
                          <Icon
                            aria-hidden="true"
                            className="shrink-0 text-gray-400"
                            size={18}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-gray-800">
                              {file.name}
                            </span>
                            <span className="block text-xs text-gray-500">
                              {[
                                getFileFormat(file.name, file.type),
                                formatFileSize(file.size),
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${file.name}`}
                            className="flex size-9 shrink-0 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-destructive/10 hover:text-destructive"
                            onClick={() =>
                              setSelectedFiles((current) =>
                                current.filter(
                                  (selected) =>
                                    getLocalFileKey(selected) !==
                                    getLocalFileKey(file)
                                )
                              )
                            }
                            disabled={isPending}
                          >
                            <X aria-hidden="true" size={17} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {uploadStatus && (
                <p role="status" className="text-sm text-gray-500">
                  {uploadStatus}
                </p>
              )}
              {attachmentError && (
                <p role="alert" className="text-sm text-destructive">
                  {attachmentError}
                </p>
              )}
              {submissionError && (
                <p role="alert" className="text-sm text-destructive">
                  {submissionError}
                </p>
              )}
              <p className="text-xs text-gray-500">
                The API does not specify file type restrictions. Files are
                uploaded individually after the project is saved.
              </p>
            </div>
          </section>

          {canAssignProjectMember && (
          <section className="space-y-4 border-t border-gray-100 pt-5">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Assign teams
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Choose one or more teams by name.
              </p>
            </div>

            <div className="space-y-3">
              <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2">
                {areTeamsLoading && (
                  <p className="p-3 text-sm text-gray-500">Loading teams...</p>
                )}

                {teamsError && (
                  <div className="flex items-center justify-between gap-3 p-3">
                    <p role="alert" className="text-sm text-destructive">
                      Failed to load teams: {teamsError.message}
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void refetchTeams()}
                    >
                      Retry
                    </Button>
                  </div>
                )}

                {!areTeamsLoading &&
                  !teamsError &&
                  availableTeams.map((team) => (
                    <label
                      key={team.id}
                      className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        checked={teamIds.includes(team.id)}
                        onChange={(event) =>
                          handleTeamSelection(team, event.target.checked)
                        }
                        disabled={isPending || isTeamsPlaceholderData}
                        className="h-4 w-4 accent-primary"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-gray-800">
                          {team.name}
                        </span>
                        <span className="block text-xs text-gray-500">
                          {team.members_count} members
                        </span>
                      </span>
                    </label>
                  ))}

                {!areTeamsLoading &&
                  !teamsError &&
                  availableTeams.length === 0 && (
                    <p className="p-3 text-sm text-gray-500">
                      No teams available.
                    </p>
                  )}
              </div>

              {teamPagination && teamPagination.last_page > 1 && (
                <div className="flex items-center justify-between">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setTeamPage((page) => page - 1)}
                    disabled={
                      teamPage <= 1 ||
                      areTeamsLoading ||
                      isTeamsPlaceholderData
                    }
                  >
                    Previous
                  </Button>
                  <span className="text-xs text-gray-500">
                    {isTeamsPlaceholderData
                      ? `Loading page ${teamPage}...`
                      : `Page ${teamPagination.current_page} of ${teamPagination.last_page}`}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setTeamPage((page) => page + 1)}
                    disabled={
                      teamPage >= teamPagination.last_page ||
                      areTeamsLoading ||
                      isTeamsPlaceholderData
                    }
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>

            {selectedTeams.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {selectedTeams.map(({ id: teamId, name: teamName }) => {
                  return (
                    <li
                      key={teamId}
                      className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary"
                    >
                      <span>{teamName ?? `Team ${teamId}`}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${teamName ?? `team ${teamId}`}`}
                        className="rounded-full hover:bg-primary/10"
                        onClick={() => {
                          const isAlreadyAssigned =
                            project?.teams.some((team) => team.id === teamId) ??
                            false;

                          if (!project || !isAlreadyAssigned) {
                            setSelectedTeams((current) =>
                              current.filter((team) => team.id !== teamId)
                            );
                            return;
                          }

                          deleteProjectTeam(
                            { projectId: project.id, teamId },
                            {
                              onSuccess: () =>
                                setSelectedTeams((current) =>
                                  current.filter((team) => team.id !== teamId)
                                ),
                            }
                          );
                        }}
                        disabled={isPending}
                      >
                        <X aria-hidden="true" size={14} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">
              <span className="text-destructive">*</span> Required fields
            </p>
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                className="min-w-24 rounded-lg"
                onClick={() => handleOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="min-w-36 gap-2 rounded-lg"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <LoaderCircle
                      aria-hidden="true"
                      className="animate-spin"
                      size={16}
                    />
                    {project ? "Saving…" : "Creating…"}
                  </>
                ) : (
                  <>
                    <Plus aria-hidden="true" size={16} />
                    {project ? "Save changes" : "Create project"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function getLocalFileKey(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}:${file.type}`;
}

function getFileExtension(name: string) {
  const cleanName = name.split(/[?#]/, 1)[0] ?? "";
  const separator = cleanName.lastIndexOf(".");
  return separator > 0 ? cleanName.slice(separator + 1).toLowerCase() : "";
}

function getFileFormat(name: string, mimeType?: string) {
  const extension = getFileExtension(name);
  if (extension) return extension.toUpperCase();

  const mimeSubtype = mimeType?.split("/").pop();
  return mimeSubtype ? mimeSubtype.toUpperCase() : "File";
}

function getFileTypeIcon(name: string, mimeType?: string): LucideIcon {
  const type = mimeType?.toLowerCase() ?? "";
  const extension = getFileExtension(name);

  if (type.startsWith("image/")) return ImageIcon;
  if (
    type.includes("presentation") ||
    type.includes("powerpoint") ||
    ["odp", "ppt", "pptx"].includes(extension)
  ) {
    return Presentation;
  }
  if (
    type.includes("spreadsheet") ||
    type.includes("excel") ||
    ["csv", "ods", "xls", "xlsx"].includes(extension)
  ) {
    return FileSpreadsheet;
  }
  if (
    type.includes("zip") ||
    type.includes("compressed") ||
    ["7z", "gz", "rar", "tar", "zip"].includes(extension)
  ) {
    return Archive;
  }
  if (
    type.includes("pdf") ||
    type.includes("word") ||
    ["doc", "docx", "odt", "pdf", "rtf"].includes(extension)
  ) {
    return FileText;
  }

  return FileIcon;
}

function formatFileSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}
