import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const TABLE_HEADERS = [
  "Project Name",
  "Start Date",
  "Deadline",
  "Status",
  "Files",
  "Teams",
  "Priority",
  "Actions",
] as const;

const ROWS = Array.from({ length: 7 }, (_, index) => index);

export function ProjectsPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading projects">
      {/* Filters Skeleton */}
      <div className="mt-6 sm:mt-10 flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between">
        <Skeleton className="h-10 w-full md:max-w-xs lg:max-w-sm rounded-[100px]" />
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-3 w-full md:w-auto">
          <Skeleton className="h-10 w-full sm:w-40 lg:w-44 rounded-2xl" />
          <Skeleton className="h-10 w-full sm:w-40 lg:w-44 rounded-2xl" />
        </div>
      </div>

      {/* Mobile Cards Skeleton */}
      <div className="mt-6 space-y-3.5 md:hidden">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-secondary-100/70 bg-white p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-full" />
                <Skeleton className="h-4 w-32" />
              </div>
              <Skeleton className="size-7 rounded-md" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="ml-auto h-4 w-16" />
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <Skeleton className="h-3.5 w-36" />
              <div className="flex -space-x-1.5">
                <Skeleton className="size-6 rounded-full border-2 border-white" />
                <Skeleton className="size-6 rounded-full border-2 border-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table Skeleton */}
      <div className="settings-sidebar-scrollbar mt-6 hidden w-full overflow-x-auto rounded-xl border border-secondary-100/60 bg-white shadow-2xs md:block">
        <Table className="min-w-225">
          <TableHeader>
            <TableRow className="border-b border-secondary-100 hover:bg-transparent">
              {TABLE_HEADERS.map((header) => (
                <TableHead
                  key={header}
                  className="text-base lg:text-lg font-medium text-text-primary whitespace-nowrap"
                >
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {ROWS.map((row) => (
              <TableRow
                key={row}
                className="h-15 bg-white py-1 hover:bg-secondary-50"
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-8 shrink-0 rounded-full" />
                    <Skeleton className="h-4 w-36" />
                  </div>
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-20" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-20" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-20" />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Skeleton className="size-4 rounded-sm" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex -space-x-2">
                    <Skeleton className="size-7 rounded-full border-2 border-white" />
                    <Skeleton className="size-7 rounded-full border-2 border-white" />
                    <Skeleton className="size-7 rounded-full border-2 border-white" />
                  </div>
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-16" />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Skeleton className="size-8 rounded-md" />
                    <Skeleton className="size-8 rounded-md" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-6 flex justify-center gap-2">
        <Skeleton className="size-9 rounded-md" />
        <Skeleton className="size-9 rounded-md" />
        <Skeleton className="size-9 rounded-md" />
        <Skeleton className="size-9 rounded-md" />
      </div>
    </div>
  );
}
