"use client";

import { useMemo, useState } from "react";
import { LoaderCircle, Users } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useGetProjectTeams } from "@/hooks/projects/use-get-project-teams";
import type {
  ProjectAssignedTeamMember,
  Project,
} from "@/types/project";

interface ProjectTeamMembersProps {
  project: Pick<Project, "id" | "name">;
}

interface ProjectMemberWithTeams {
  member: ProjectAssignedTeamMember;
  teamNames: string[];
}

const MAX_VISIBLE_AVATARS = 4;

export function ProjectTeamMembers({ project }: ProjectTeamMembersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data: teams = [], isPending, error } = useGetProjectTeams(project.id);

  const members = useMemo(() => {
    const membersById = new Map<
      number,
      { member: ProjectAssignedTeamMember; teamNames: Set<string> }
    >();

    for (const team of teams) {
      for (const member of team.members) {
        const existing = membersById.get(member.id);
        if (existing) {
          existing.teamNames.add(team.name);
        } else {
          membersById.set(member.id, {
            member,
            teamNames: new Set([team.name]),
          });
        }
      }
    }

    return Array.from(membersById.values()).map(
      ({ member, teamNames }): ProjectMemberWithTeams => ({
        member,
        teamNames: Array.from(teamNames),
      })
    );
  }, [teams]);

  const visibleMembers = members.slice(0, MAX_VISIBLE_AVATARS);
  const additionalMembers = members.length - visibleMembers.length;
  const openDialog = () => setIsOpen(true);

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        aria-label={`View team members for ${project.name}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={openDialog}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openDialog();
          }
        }}
        className="flex max-w-full cursor-pointer items-center rounded-full transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        {isPending ? (
          <span className="flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          </span>
        ) : members.length > 0 ? (
          <AvatarGroup className="*:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-white">
            {visibleMembers.map(({ member }) => (
              <Avatar key={member.id} size="sm">
                <AvatarImage src={member.avatar_url ?? undefined} alt="" />
                <AvatarFallback className="bg-primary/10 text-[9px] font-semibold text-primary">
                  {getInitials(member.name)}
                </AvatarFallback>
              </Avatar>
            ))}
            {additionalMembers > 0 && (
              <AvatarGroupCount className="size-6 text-[10px]">
                +{additionalMembers}
              </AvatarGroupCount>
            )}
          </AvatarGroup>
        ) : (
          <span className="flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Users aria-hidden="true" className="size-4" />
          </span>
        )}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader className="pr-8">
            <DialogTitle className="break-words">{project.name}</DialogTitle>
            <DialogDescription>
              {isPending
                ? "Loading team members..."
                : error
                  ? "Unable to load team members"
                  : `${members.length} team ${
                      members.length === 1 ? "member" : "members"
                    }`}
            </DialogDescription>
          </DialogHeader>

          {isPending ? (
            <p role="status" className="py-8 text-center text-sm text-muted-foreground">
              Loading team members...
            </p>
          ) : error ? (
            <p role="alert" className="py-8 text-center text-sm text-destructive">
              {error.message}
            </p>
          ) : members.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No team members are assigned to this project.
            </p>
          ) : (
            <ul className="flex flex-col divide-y">
              {members.map(({ member, teamNames }) => (
                <li
                  key={member.id}
                  className="flex items-center gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <Avatar>
                    <AvatarImage
                      src={member.avatar_url ?? undefined}
                      alt={member.name}
                    />
                    <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                      {getInitials(member.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text-primary">
                      {member.name}
                    </p>
                    <p className="truncate text-xs text-text-secondary">
                      {[
                        member.role_in_team,
                        member.is_leader ? "Team lead" : "",
                        teamNames.join(", "),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function getInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return initials || "?";
}
