"use client";

import { useState } from "react";
import { DndContext, closestCorners, type DragEndEvent } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import type { TaskBoardProps, TaskStatus } from "../../../types/tasks.types";
import { TaskColumn } from "./task-column";

export const TaskBoard = ({
  columns,
  onAddTask,
  onTaskClick,
  canEditTask = Boolean(onTaskClick),
  canDeleteTask = false,
  onTaskMove,
}: TaskBoardProps) => {
  const [selectedColumn, setSelectedColumn] = useState<string>("all");

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || !onTaskMove) return;

    const taskId = String(active.id);
    const taskExists = columns.some((column) =>
      column.tasks.some((task) => task.id === taskId)
    );
    if (!taskExists) return;

    const targetData = over.data.current;
    const targetStatus = targetData?.status;
    if (!isTaskStatus(targetStatus)) return;

    const targetColumn = columns.find((column) => column.id === targetStatus);
    if (!targetColumn) return;

    const targetIndex =
      targetData?.type === "task" && typeof targetData.index === "number"
        ? targetData.index
        : targetColumn.tasks.length;

    onTaskMove(taskId, targetStatus, targetIndex);
  };

  const totalTasksCount = columns.reduce(
    (acc, col) => acc + col.tasks.length,
    0
  );

  const displayedColumns =
    selectedColumn === "all"
      ? columns
      : columns.filter((col) => col.id === selectedColumn);

  const board = (
    <div className="space-y-4">
      {/* Mobile Column Quick Switcher (visible on screens < 640px) */}
      <div className="flex sm:hidden items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <button
          type="button"
          onClick={() => setSelectedColumn("all")}
          className={cn(
            "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer",
            selectedColumn === "all"
              ? "bg-primary text-white shadow-xs"
              : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
          )}
        >
          All ({totalTasksCount})
        </button>

        {columns.map((column) => (
          <button
            key={column.id}
            type="button"
            onClick={() => setSelectedColumn(column.id)}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer",
              selectedColumn === column.id
                ? "bg-primary text-white shadow-xs"
                : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
            )}
          >
            {column.title} ({column.tasks.length})
          </button>
        ))}
      </div>

      {/* Grid of Columns: 1 col on mobile (or single filtered column), 2 cols on sm, 4 cols on lg */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {displayedColumns.map((column) => (
          <TaskColumn
            key={column.id}
            column={column}
            onAddTask={onAddTask}
            onTaskClick={onTaskClick}
            canEditTask={canEditTask}
            canDeleteTask={canDeleteTask}
            enableDragAndDrop={Boolean(onTaskMove)}
          />
        ))}
      </div>
    </div>
  );

  if (!onTaskMove) return board;

  return (
    <DndContext collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
      {board}
    </DndContext>
  );
};

function isTaskStatus(value: unknown): value is TaskStatus {
  return (
    value === "todo" ||
    value === "in-progress" ||
    value === "in-review" ||
    value === "completed"
  );
}