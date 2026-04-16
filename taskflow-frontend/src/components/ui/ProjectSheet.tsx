import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useState, useEffect } from 'react';
import type { Project } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; description: string }) => void;
  project?: Project | null;
}

export default function ProjectSheet({ open, onClose, onSubmit, project }: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (open) {
      if (project) {
        setName(project.name);
        setDescription(project.description || '');
      } else {
        setName('');
        setDescription('');
      }
    }
  }, [open, project]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), description: description.trim() });
    setName('');
    setDescription('');
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:w-[480px] bg-tf-black-soft border-l border-tf-black-border rounded-none p-0">
        <div className="p-8 md:p-10 h-full flex flex-col">
          <SheetHeader className="mb-12">
            <SheetTitle className="text-label tracking-[4px] text-tf-white-muted font-normal">
              {project ? 'EDIT PROJECT' : 'NEW PROJECT'}
            </SheetTitle>
            <SheetDescription className="text-[11px] text-tf-white-muted/50 mt-2">
              {project ? 'Update the details of your project below.' : 'Create a new project workspace.'}
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit} className="flex flex-col flex-1 gap-10">
            <div>
              <label className="text-label text-tf-white-muted text-[10px] mb-2 block">PROJECT NAME</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-tf-black-border focus:border-tf-accent text-tf-white text-[15px] py-4 px-0 transition-colors duration-200 placeholder:text-tf-black-border outline-none"
                placeholder="Enter project name"
                required
              />
            </div>
            <div>
              <label className="text-label text-tf-white-muted text-[10px] mb-2 block">DESCRIPTION</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full bg-transparent border-0 border-b border-tf-black-border focus:border-tf-accent text-tf-white text-[15px] py-4 px-0 transition-colors duration-200 placeholder:text-tf-black-border outline-none resize-y"
                placeholder="Describe your project"
              />
            </div>

            <div className="mt-auto">
              <button
                type="submit"
                className="w-full h-[52px] bg-transparent border border-tf-white text-tf-white text-[12px] font-medium tracking-[3px] uppercase hover:border-tf-accent hover:text-tf-accent transition-colors duration-200 cursor-pointer"
              >
                {project ? 'SAVE CHANGES' : 'CREATE PROJECT'}
              </button>
            </div>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
