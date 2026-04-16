import type { Task, TaskStatus } from '@/types';
import TaskCard from './TaskCard';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const labels: Record<TaskStatus, string> = {
  todo: 'TODO',
  in_progress: 'IN PROGRESS',
  done: 'DONE',
};

interface Props {
  status: TaskStatus;
  tasks: Task[];
  isCompact?: boolean;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export default function KanbanColumn({ status, tasks, isCompact, onEdit, onDelete, onStatusChange }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex flex-col min-h-[400px] transition-all duration-200',
        isOver && 'border-l-2 border-l-tf-accent'
      )}
    >
      <div className="flex items-center gap-3 mb-6 sticky top-0 z-10 bg-tf-black/90 py-4 -mt-4">
        <span className="text-label text-tf-white-muted">{labels[status]}</span>
        <span className="text-label text-tf-white-muted/50">{tasks.length}</span>
      </div>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-1 space-y-2">
          {tasks.map((task, i) => (
            <motion.div
              key={task.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ 
                duration: 0.3, 
                delay: i * 0.03, 
                ease: 'easeOut',
                layout: { duration: 0.3 }
              }}
            >
              <TaskCard
                task={task}
                isCompact={isCompact}
                onEdit={onEdit}
                onDelete={onDelete}
                onStatusChange={onStatusChange}
              />
            </motion.div>
          ))}
        </div>
      </SortableContext>
    </div>
  );
}
