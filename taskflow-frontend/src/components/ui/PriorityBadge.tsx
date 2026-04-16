import type { TaskPriority } from '@/types';
import { cn } from '@/lib/utils';

const styles: Record<TaskPriority, string> = {
  high: 'border-tf-accent text-tf-accent bg-tf-accent-soft',
  medium: 'border-tf-white-muted text-tf-white-muted bg-transparent',
  low: 'border-tf-black-border text-tf-white-muted/50 bg-transparent',
};

export default function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span className={cn('inline-block px-2 py-0.5 text-[10px] font-medium tracking-[1.5px] uppercase border', styles[priority])}>
      {priority}
    </span>
  );
}
