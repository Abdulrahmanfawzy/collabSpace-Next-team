"use client";

import { useQuery } from "@tanstack/react-query";
import { getAllTasksAction } from "@/actions/tasks.actions";
import type { TaskFilters } from "@/types/tasks.types";
import { mapApiTasks } from "@/lib/tasks/task-mapper";

type AllTaskFilters = Omit<TaskFilters, "page" | "per_page">;

export function useGetTasks(filters: AllTaskFilters = {}) {
  return useQuery({
    queryKey: ["tasks", filters],
    queryFn: async () => {
      const tasks = await getAllTasksAction(filters);
      return mapApiTasks(tasks);
    },
    placeholderData: (previousData) => previousData,
  });
}
