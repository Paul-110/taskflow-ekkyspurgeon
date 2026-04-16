import type { Task } from '@/types';
import PriorityBadge from './PriorityBadge';
import { getInitials, hashColor, getDueDateInfo, cn } from '@/lib/utils';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useState, useRef, useEffect } from 'react';
import DeleteConfirmDialog from './DeleteConfirmDialog';

interface Props {
  task: Task;
  isCompact?: boolean;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: Task['status']) => void;
}

export default function TaskCard({ task, isCompact, onEdit, onDelete, onStatusChange }: Props) {
  const [hovered, setHovered] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pulsing, setPulsing] = useState(false);
  const prevStatusRef = useRef(task.status);

  useEffect(() => {
    if (prevStatusRef.current !== task.status) {
      prevStatusRef.current = task.status;
      setPulsing(true);
      const timer = setTimeout(() => setPulsing(false), 400);
      return () => clearTimeout(timer);
    }
  }, [task.status]);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    rotate: isDragging ? '2deg' : '0deg',
    border: isDragging ? '1px solid hsl(38, 46%, 61%)' : undefined,
  };

  const dueInfo = getDueDateInfo(task.due_date);

  return (
    <>
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        'bg-tf-black-soft border border-tf-black-border cursor-grab active:cursor-grabbing transition-all duration-300',
        isCompact ? 'p-3.5' : 'p-6',
        pulsing && 'animate-status-pulse'
      )}
    >
      <div className="flex items-start justify-between">
        <PriorityBadge priority={task.priority} />
        <div className={`transition-opacity duration-150 ${hovered ? 'opacity-100' : 'opacity-0'}`}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="text-tf-white-muted hover:text-tf-white text-lg cursor-pointer px-1" onClick={(e) => e.stopPropagation()}>
                ⋮
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-tf-black-lift border-tf-black-border rounded-none min-w-[160px]">
              <DropdownMenuItem className="text-tf-white text-[13px] rounded-none cursor-pointer" onPointerDown={(e) => e.stopPropagation()} onClick={() => onEdit(task)}>
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem className="text-tf-white text-[13px] rounded-none cursor-pointer" onPointerDown={(e) => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger className="w-full text-left">Change Status</DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-tf-black-lift border-tf-black-border rounded-none">
                    {(['todo', 'in_progress', 'done'] as const).map((s) => (
                      <DropdownMenuItem key={s} className="text-tf-white text-[13px] rounded-none cursor-pointer" onClick={() => onStatusChange(task.id, s)}>
                        {s === 'todo' ? 'Todo' : s === 'in_progress' ? 'In Progress' : 'Done'}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </DropdownMenuItem>
              <DropdownMenuItem className="text-tf-danger text-[13px] rounded-none cursor-pointer hover:text-tf-danger" onPointerDown={(e) => e.stopPropagation()} onClick={() => setDeleteOpen(true)}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <h4 className={cn(
        "font-medium text-tf-white leading-tight",
        isCompact ? "text-[13px] mt-2" : "text-[15px] mt-4"
      )}>
        {task.title}
      </h4>
      {task.description && !isCompact && (
        <p className="text-[13px] text-tf-white-muted mt-2 line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center justify-between mt-5">
        <div className="flex items-center gap-2">
          {task.assignee_name && (
            <>
              <div
                className={cn(
                  "flex items-center justify-center font-medium text-tf-white",
                  isCompact ? "w-6 h-6 text-[8px]" : "w-8 h-8 text-[10px]"
                )}
                style={{ backgroundColor: hashColor(task.assignee_name), borderRadius: '50%' }}
              >
                {getInitials(task.assignee_name)}
              </div>
              {!isCompact && <span className="text-[12px] text-tf-white-muted">{task.assignee_name}</span>}
            </>
          )}
        </div>
        {dueInfo && (
          <span className={`text-[11px] tracking-[1px] font-medium ${dueInfo.className}`}>
            {dueInfo.label}
          </span>
        )}
      </div>
    </div>

    <DeleteConfirmDialog
      open={deleteOpen}
      onOpenChange={setDeleteOpen}
      onConfirm={() => { setDeleteOpen(false); onDelete(task.id); }}
      itemTitle={task.title}
      itemType="TASK"
    />
    </>
  );
}
