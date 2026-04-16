import type { TaskStatus } from '@/types';

const dotColor: Record<TaskStatus, string> = {
  todo: 'bg-tf-white-muted',
  in_progress: 'bg-tf-accent',
  done: 'bg-tf-success',
};

const labels: Record<TaskStatus, string> = {
  todo: 'TODO',
  in_progress: 'IN PROGRESS',
  done: 'DONE',
};

export default function StatusPill({ status, count }: { status: TaskStatus; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[1px] text-tf-white-muted">
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor[status]}`} />
      {count !== undefined ? `${count} ${labels[status].toLowerCase()}` : labels[status]}
    </span>
  );
}
