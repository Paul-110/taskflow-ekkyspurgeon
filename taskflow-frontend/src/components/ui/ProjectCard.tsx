import type { Project, Task } from '@/types';
import StatusPill from './StatusPill';
import { padIndex } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { projectService } from '@/services/projectService';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import DeleteConfirmDialog from './DeleteConfirmDialog';

interface Props {
  project: Project;
  index: number;
  tasks: Task[];
  onClick: () => void;
  onEdit: (project: Project) => void;
  onDelete: (projectId: string) => void;
}

export default function ProjectCard({ project, index, tasks, onClick, onEdit, onDelete }: Props) {
  const [hovered, setHovered] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  
  const { data: stats } = useQuery({
    queryKey: ['projectStats', project.id],
    queryFn: () => projectService.getProjectStats(project.id!),
    enabled: !!project.id,
    refetchInterval: 10000, // Optional fallback polling, though socket handles main invalidations
  });

  const todo = stats?.todo || 0;
  const doing = stats?.in_progress || 0;
  const done = stats?.done || 0;

  return (
    <>
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="flex flex-col bg-tf-black-soft hover:bg-tf-black-lift transition-colors duration-200 cursor-pointer p-8 md:p-10 min-h-[320px]"
    >
      <div className="flex justify-between items-start">
        <span className="font-mono text-xs text-tf-white-muted">{padIndex(index)}</span>
        <div className={`transition-opacity duration-150 ${hovered ? 'opacity-100' : 'opacity-0'}`}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="text-tf-white-muted hover:text-tf-white text-lg cursor-pointer px-1 -mt-2" onClick={(e) => e.stopPropagation()}>
                ⋮
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-tf-black-lift border-tf-black-border rounded-none min-w-[160px]">
              <DropdownMenuItem className="text-tf-white text-[13px] rounded-none cursor-pointer" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onEdit(project); }}>
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem className="text-tf-danger text-[13px] rounded-none cursor-pointer hover:text-tf-danger" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setDeleteOpen(true); }}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="mt-10">
        <h3 className="font-display text-[28px] font-normal text-tf-white leading-tight line-clamp-2">
          {project.name}
        </h3>
        {project.description && (
          <p className="text-[13px] text-tf-white-muted mt-3 line-clamp-2 leading-relaxed">
            {project.description}
          </p>
        )}
      </div>

      <div className="mt-auto pt-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <StatusPill status="todo" count={todo} />
            <StatusPill status="in_progress" count={doing} />
            <StatusPill status="done" count={done} />
          </div>
          <span className={`text-lg transition-colors duration-200 ${hovered ? 'text-tf-accent' : 'text-tf-white-muted'}`}>
            →
          </span>
        </div>
        <p className="font-mono text-[10px] text-tf-white-muted/50 mt-4">
          {format(parseISO(project.created_at), 'dd MMM yyyy').toUpperCase()}
        </p>
      </div>
    </div>
    <DeleteConfirmDialog
      open={deleteOpen}
      onOpenChange={setDeleteOpen}
      onConfirm={() => { setDeleteOpen(false); onDelete(project.id!); }}
      itemTitle={project.name}
      itemType="PROJECT"
    />
    </>
  );
}
