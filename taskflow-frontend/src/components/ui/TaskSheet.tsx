import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useState, useEffect } from 'react';
import type { Task, TaskStatus, TaskPriority } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Task>) => void;
  onDelete?: (taskId: string) => void;
  task?: Task | null;
}

export default function TaskSheet({ open, onClose, onSubmit, onDelete, task }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [assigneeName, setAssigneeName] = useState('');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setStatus(task.status);
      setPriority(task.priority);
      setAssigneeName(task.assignee_name || '');
      setDueDate(task.due_date ? task.due_date.split('T')[0] : '');
    } else {
      setTitle('');
      setDescription('');
      setStatus('todo');
      setPriority('medium');
      setAssigneeName('');
      setDueDate('');
    }
  }, [task, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      ...(task ? { id: task.id } : {}),
      title: title.trim(),
      description: description.trim() || undefined,
      status,
      priority,
      assignee_name: assigneeName.trim() || undefined,
      due_date: dueDate || undefined,
    });
    onClose();
  };

  const selectClass = "w-full bg-tf-black border-0 border-b border-tf-black-border focus:border-tf-accent text-tf-white text-[15px] py-4 px-0 transition-colors duration-200 outline-none appearance-none cursor-pointer";
  const inputClass = "w-full bg-transparent border-0 border-b border-tf-black-border focus:border-tf-accent text-tf-white text-[15px] py-4 px-0 transition-colors duration-200 placeholder:text-tf-black-border outline-none";

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:w-[520px] bg-tf-black-soft border-l border-tf-black-border rounded-none p-0">
        <div className="p-8 md:p-10 h-full flex flex-col overflow-y-auto">
          <SheetHeader className="mb-12">
            <SheetTitle className="text-label tracking-[4px] text-tf-white-muted font-normal">
              {task ? 'EDIT TASK' : 'NEW TASK'}
            </SheetTitle>
            <SheetDescription className="text-[11px] text-tf-white-muted/50 mt-2">
              {task ? 'Modify the properties of this task.' : 'Add a new task to your project.'}
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit} className="flex flex-col flex-1 gap-8">
            <div>
              <label className="text-label text-tf-white-muted text-[10px] mb-2 block">TITLE</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={`${inputClass} !text-[18px]`} placeholder="Task title" required />
            </div>

            <div>
              <label className="text-label text-tf-white-muted text-[10px] mb-2 block">DESCRIPTION</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={`${inputClass} resize-y`} placeholder="Describe this task" />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-label text-tf-white-muted text-[10px] mb-2 block">STATUS</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)} className={selectClass}>
                  <option value="todo">Todo</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div>
                <label className="text-label text-tf-white-muted text-[10px] mb-2 block">PRIORITY</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className={selectClass}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-label text-tf-white-muted text-[10px] mb-2 block">ASSIGNEE</label>
              <input value={assigneeName} onChange={(e) => setAssigneeName(e.target.value)} className={inputClass} placeholder="Assignee name" />
            </div>

            <div>
              <label className="text-label text-tf-white-muted text-[10px] mb-2 block">DUE DATE</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={`${inputClass} color-scheme-dark`} style={{ colorScheme: 'dark' }} />
            </div>

            <div className="mt-auto pt-8 flex items-center justify-between">
              {task && onDelete && (
                <button type="button" onClick={() => { onDelete(task.id); onClose(); }} className="text-label text-tf-danger cursor-pointer gold-underline">
                  DELETE TASK
                </button>
              )}
              <button
                type="submit"
                className="ml-auto h-[52px] px-8 bg-transparent border border-tf-accent text-tf-accent text-[12px] font-medium tracking-[3px] uppercase hover:bg-tf-accent hover:text-tf-black transition-colors duration-200 cursor-pointer"
              >
                SAVE TASK
              </button>
            </div>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
