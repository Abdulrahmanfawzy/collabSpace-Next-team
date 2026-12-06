import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CreateProjectDialog } from "./create-project-dialog"

export function ProjectsHeader() {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="text-xl sm:text-2xl font-semibold text-text-primary">All Projects</h1>
      <CreateProjectDialog
        trigger={
          <Button variant="default" size="default" className="w-full sm:w-auto rounded-3xl justify-center cursor-pointer">
            Add Project
            <Plus size={18} />
          </Button>
        }
      />
    </header>
  )
}
