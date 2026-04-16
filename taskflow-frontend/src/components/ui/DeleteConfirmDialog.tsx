import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogCancel,
  AlertDialogAction,
  AlertDialogTitle,
  AlertDialogDescription,
} from '@/components/ui/alert-dialog';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  itemTitle: string;
  itemType?: 'TASK' | 'PROJECT';
}

export default function DeleteConfirmDialog({ open, onOpenChange, onConfirm, itemTitle, itemType = 'TASK' }: Props) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogPortal>
        <AlertDialogOverlay className="bg-black/70" />
        <AlertDialogContent className="bg-tf-black-soft border border-tf-black-border rounded-none max-w-[420px] p-10">
          <AlertDialogTitle className="text-label tracking-[3px] text-tf-white-muted mb-6">
            DELETE {itemType}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-[15px] text-tf-white leading-relaxed">
            Are you sure you want to delete{' '}
            <span className="text-tf-accent">"{itemTitle}"</span>?
            <span className="block text-[13px] text-tf-white-muted mt-2">This action cannot be undone.</span>
          </AlertDialogDescription>

          <div className="flex items-center justify-end gap-3 mt-10">
            <AlertDialogCancel className="h-[44px] px-6 bg-transparent border border-tf-black-border text-tf-white-muted text-[11px] font-medium tracking-[2px] uppercase hover:border-tf-white hover:text-tf-white transition-colors duration-200 cursor-pointer rounded-none">
              CANCEL
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={onConfirm}
              className="h-[44px] px-6 bg-transparent border border-tf-danger text-tf-danger text-[11px] font-medium tracking-[2px] uppercase hover:bg-tf-danger hover:text-tf-white transition-colors duration-200 cursor-pointer rounded-none"
            >
              DELETE
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialogPortal>
    </AlertDialog>
  );
}
