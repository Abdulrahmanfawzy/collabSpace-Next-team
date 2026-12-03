import { Calendar, File, FileText } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import Link from "next/link"
import type { Project } from "@/types/project"
import { ProjectRowActions } from "./project-row-actions"
import { useProjectPermissions } from "./use-project-permissions"

interface ProjectsTableProps {
  projects: Project[]
}

const TABLE_HEADERS = [
  "Project Name",
  "Start Date",
  "Deadline",
  "Status",
  "Files",
  "Teams",
  "Priority",
  "Actions",
] as const

const PRIORITY_STYLES: Record<Project["priority"], string> = {
  High: "text-red-500",
  Medium: "text-yellow-500",
  Low: "text-green-500",
  Critical: "text-purple-500",
}

const PRIORITY_BADGE_STYLES: Record<Project["priority"], string> = {
  High: "bg-red-50 text-red-600 border border-red-200/60",
  Medium: "bg-yellow-50 text-yellow-700 border border-yellow-200/60",
  Low: "bg-green-50 text-green-700 border border-green-200/60",
  Critical: "bg-purple-50 text-purple-700 border border-purple-200/60",
}

const STATUS_STYLES: Record<Project["status"], string> = {
  "Completed": "text-[#2BA52E]",
  "Planning": "text-[#F5A623]",
  "In Progress": "text-[#FA2B75]",
  "On Hold": "text-[#F5A623]",
  "Pending": "text-[#F5A623]",
  "Cancelled": "text-[#F5A623]",
}

const STATUS_BADGE_STYLES: Record<Project["status"], string> = {
  Completed: "bg-emerald-50 text-[#2BA52E] border border-emerald-200/60",
  Planning: "bg-amber-50 text-[#F5A623] border border-amber-200/60",
  "In Progress": "bg-pink-50 text-[#FA2B75] border border-pink-200/60",
  "On Hold": "bg-amber-50 text-[#F5A623] border border-amber-200/60",
  Pending: "bg-amber-50 text-[#F5A623] border border-amber-200/60",
  Cancelled: "bg-gray-100 text-gray-600 border border-gray-200/60",
}

const headerClass = "text-base lg:text-lg font-medium text-text-primary whitespace-nowrap"

export function ProjectsTable({ projects }: ProjectsTableProps) {
  const { canEditProject, canDeleteProject } = useProjectPermissions()
  const showActions = canEditProject || canDeleteProject

  return (
    <>
      {/* Mobile Card View (shown below md screen) */}
      <div className="mt-6 space-y-3.5 md:hidden">
        {projects.map((project) => (
          <article
            key={project.id}
            className="rounded-xl border border-secondary-100/70 bg-white p-4 shadow-2xs transition hover:shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#F2EAF2]">
                  <FileText size={18} className="text-[#7D2D7E]" />
                </div>
                <Link
                  href={`/projects/${project.id}`}
                  className="truncate text-base font-semibold text-text-primary hover:text-primary transition"
                >
                  {project.name}
                </Link>
              </div>

              {showActions && (
                <div className="shrink-0">
                  <ProjectRowActions project={project} />
                </div>
              )}
            </div>

            {/* Badges: Status, Priority, Files */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  STATUS_BADGE_STYLES[project.status] ?? STATUS_STYLES[project.status]
                }`}
              >
                {project.status}
              </span>

              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  PRIORITY_BADGE_STYLES[project.priority] ?? PRIORITY_STYLES[project.priority]
                }`}
              >
                {project.priority} Priority
              </span>

              <div className="ml-auto flex items-center gap-1 text-xs text-text-secondary">
                <File size={13} className="text-orange-400" />
                <span>{project.files_count} Files</span>
              </div>
            </div>

            {/* Dates and Teams */}
            <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs text-text-secondary">
              <div className="flex items-center gap-1.5">
                <Calendar size={13} className="text-gray-400" />
                <span>
                  {project.start_date} – {project.deadline}
                </span>
              </div>

              <div className="flex items-center -space-x-1.5">
                {project.teams.map((team) => (
                  <div
                    key={team.id}
                    title={team.name}
                    className="flex size-6 items-center justify-center rounded-full border-2 border-white bg-primary/70 text-[9px] font-semibold text-white"
                  >
                    {team.name.charAt(0).toUpperCase()}
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Desktop / Tablet Table View (shown on md screen and up) */}
      <div className="settings-sidebar-scrollbar mt-6 hidden w-full overflow-x-auto rounded-xl border border-secondary-100/60 bg-white shadow-2xs md:block">
        <Table className="min-w-225">
          <TableHeader>
            <TableRow className="border-b border-secondary-100 hover:bg-transparent pt-2 pb-4">
              {TABLE_HEADERS.filter(
                (header) => header !== "Actions" || showActions
              ).map((header) => (
                <TableHead key={header} className={headerClass}>
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {projects.map((project) => (
              <TableRow
                key={project.id}
                className="h-15 bg-white hover:bg-secondary-50/70 py-1"
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#F2EAF2]">
                      <FileText size={16} className="text-[#7D2D7E]" />
                    </div>
                    <Link
                      href={`/projects/${project.id}`}
                      className="text-sm font-medium text-text-primary hover:text-primary transition"
                    >
                      {project.name}
                    </Link>
                  </div>
                </TableCell>

                <TableCell className="text-sm text-text-primary whitespace-nowrap">
                  {project.start_date}
                </TableCell>

                <TableCell className="text-sm text-text-primary whitespace-nowrap">
                  {project.deadline}
                </TableCell>

                <TableCell className="whitespace-nowrap">
                  <span className={`text-sm font-medium ${STATUS_STYLES[project.status]}`}>
                    {project.status}
                  </span>
                </TableCell>

                <TableCell className="whitespace-nowrap">
                  <div className="flex items-center gap-2 text-sm text-text-primary">
                    <File size={16} className="text-orange-400" />
                    <span>{project.files_count} Files</span>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex items-center -space-x-2">
                    {project.teams.map((team) => (
                      <div
                        key={team.id}
                        title={team.name}
                        className="flex size-7 items-center justify-center rounded-full border-2 border-white bg-primary/50 text-[9px] font-semibold text-white"
                      >
                        {team.name.charAt(0).toUpperCase()}
                      </div>
                    ))}
                  </div>
                </TableCell>

                <TableCell>
                  <div
                    className={`text-sm font-medium ${PRIORITY_STYLES[project.priority]}`}
                  >
                    {project.priority}
                  </div>
                </TableCell>

                {showActions && (
                  <TableCell>
                    <ProjectRowActions project={project} />
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
