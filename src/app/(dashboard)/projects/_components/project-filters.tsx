import { Input } from "@/components/ui/input"
import { CommonSelect } from "@/components/common/common-select"
import { Search } from "lucide-react"

const statusOptions = [
  { label: "All Statuses", value: "all" },
  { label: "Planning", value: "Planning" },
  { label: "In Progress", value: "In Progress" },
  { label: "On Hold", value: "On Hold" },
  { label: "Completed", value: "Completed" },
];

const priorityOptions = [
  { label: "All Priorities", value: "all" },
  { label: "Low", value: "Low" },
  { label: "Medium", value: "Medium" },
  { label: "High", value: "High" },
  { label: "Critical", value: "Critical" },
];
interface ProjectFiltersProps {
  search: string;
  status: string;
  priority: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
}

export function ProjectFilters({search, status, priority, onSearchChange, onStatusChange, onPriorityChange}: ProjectFiltersProps) {
  return (
    <div className="mt-6 sm:mt-10 flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between">
      <div className="relative w-full md:max-w-xs lg:max-w-sm">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-neutral-900" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full h-10! rounded-[100px] pl-11 bg-white border border-bg-label placeholder:text-neutral-900 text-sm"
          placeholder="Search projects..."
        />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-3 w-full md:w-auto">
        <CommonSelect
          options={statusOptions}
          placeholder="All statuses"
          value={status}
          onValueChange={onStatusChange}
          triggerClassName="w-full sm:w-40 lg:w-44 text-xs sm:text-sm"
        />
        <CommonSelect
          options={priorityOptions}
          placeholder="All priorities"
          value={priority}
          onValueChange={onPriorityChange}
          triggerClassName="w-full sm:w-40 lg:w-44 text-xs sm:text-sm"
        />
      </div>
    </div>
  )
}
