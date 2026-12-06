"use client";

import { useState } from "react";
import {
  Archive,
  Download,
  File,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Presentation,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useGetAllProjectFiles } from "@/hooks/files/use-get-all-project-files";
import type { Project } from "@/types/project";
import type { ProjectFile } from "@/types/files.types";

interface ProjectFilesDialogProps {
  project: Pick<Project, "id" | "name" | "files_count">;
}

interface FileTypePresentation {
  Icon: LucideIcon;
  className: string;
}

export function ProjectFilesDialog({ project }: ProjectFilesDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data: files = [], isPending, error } = useGetAllProjectFiles(
    project.id,
    isOpen
  );

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Open files for ${project.name} (${project.files_count})`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        className="h-8 cursor-pointer gap-1.5 rounded-full px-2 text-text-secondary transition-colors hover:bg-primary/10 hover:text-primary"
      >
        <FolderOpen aria-hidden="true" size={18} />
        <span className="text-xs tabular-nums">{project.files_count}</span>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader className="pr-8">
            <DialogTitle className="break-words">{project.name}</DialogTitle>
            <DialogDescription>
              {isPending
                ? "Loading project files..."
                : error
                  ? "Unable to load project files"
                  : `${files.length} project ${
                      files.length === 1 ? "file" : "files"
                    }`}
            </DialogDescription>
          </DialogHeader>

          {isPending ? (
            <p role="status" className="py-8 text-center text-sm text-muted-foreground">
              Loading project files...
            </p>
          ) : error ? (
            <p role="alert" className="py-8 text-center text-sm text-destructive">
              {error.message}
            </p>
          ) : files.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No files have been uploaded to this project.
            </p>
          ) : (
            <ul className="flex flex-col divide-y">
              {files.map((file) => (
                <ProjectFileRow key={file.id} file={file} />
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function ProjectFileRow({ file }: { file: ProjectFile }) {
  const { Icon, className } = getFileTypePresentation(file);
  const format = getFileFormat(file);

  return (
    <li className="flex min-w-0 items-center gap-3 py-3 first:pt-1 last:pb-1">
      <span
        aria-hidden="true"
        className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${className}`}
      >
        <Icon size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-text-primary">
          {file.name}
        </p>
        <p className="mt-0.5 text-xs text-text-secondary">
          {[format, file.size].filter(Boolean).join(" · ")}
        </p>
      </div>
      {file.downloadUrl ? (
        <a
          href={file.downloadUrl}
          download={file.name}
          aria-label={`Download ${file.name}`}
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-primary/10 hover:text-primary"
        >
          <Download aria-hidden="true" size={17} />
        </a>
      ) : (
        <span
          aria-label={`Download unavailable for ${file.name}`}
          title="Download unavailable"
          className="flex size-9 shrink-0 items-center justify-center text-muted-foreground"
        >
          <Download aria-hidden="true" size={17} />
        </span>
      )}
    </li>
  );
}

function getFileTypePresentation(file: ProjectFile): FileTypePresentation {
  const mimeType = file.mimeType?.toLowerCase() ?? "";
  const extension = getFileExtension(file.name).toLowerCase();

  if (mimeType.startsWith("image/")) {
    return { Icon: ImageIcon, className: "bg-purple-50 text-purple-600" };
  }
  if (
    mimeType.includes("presentation") ||
    mimeType.includes("powerpoint") ||
    ["odp", "ppt", "pptx"].includes(extension)
  ) {
    return { Icon: Presentation, className: "bg-orange-50 text-orange-700" };
  }
  if (
    mimeType.includes("spreadsheet") ||
    mimeType.includes("excel") ||
    ["csv", "xls", "xlsx", "ods"].includes(extension)
  ) {
    return {
      Icon: FileSpreadsheet,
      className: "bg-green-50 text-green-700",
    };
  }
  if (
    mimeType.includes("pdf") ||
    mimeType.includes("word") ||
    ["doc", "docx", "odt", "pdf", "rtf"].includes(extension)
  ) {
    return { Icon: FileText, className: "bg-red-50 text-red-600" };
  }
  if (
    mimeType.includes("zip") ||
    mimeType.includes("compressed") ||
    ["7z", "gz", "rar", "tar", "zip"].includes(extension)
  ) {
    return { Icon: Archive, className: "bg-amber-50 text-amber-700" };
  }

  return { Icon: File, className: "bg-muted text-muted-foreground" };
}

function getFileFormat(file: ProjectFile) {
  const extension = getFileExtension(file.name);
  if (extension) return extension.toUpperCase();

  const mimeSubtype = file.mimeType?.split("/").pop();
  return mimeSubtype ? mimeSubtype.toUpperCase() : "File";
}

function getFileExtension(name: string) {
  const fileName = name.split(/[?#]/, 1)[0] ?? "";
  const extensionSeparator = fileName.lastIndexOf(".");
  return extensionSeparator > 0 ? fileName.slice(extensionSeparator + 1) : "";
}
