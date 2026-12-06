"use client";

import { useQuery } from "@tanstack/react-query";
import { getAllProjectFilesAction } from "@/actions/files.actions";

export function useGetAllProjectFiles(projectId: number, enabled = true) {
  return useQuery({
    queryKey: ["project-files", projectId, "all"],
    queryFn: () => getAllProjectFilesAction(projectId),
    enabled: enabled && Number.isInteger(projectId) && projectId > 0,
  });
}
