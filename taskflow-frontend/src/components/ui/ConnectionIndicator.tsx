import { motion } from 'framer-motion';

interface Props {
  connected: boolean;
}

export default function ConnectionIndicator({ connected }: Props) {
  return (
    <div className="flex items-center gap-1.5">
      <motion.span
        className={`block w-1.5 h-1.5 rounded-full ${connected ? 'bg-tf-success' : 'bg-tf-danger'}`}
        animate={connected ? { opacity: [1, 0.4, 1] } : { opacity: 1 }}
        transition={connected ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : {}}
      />
      <span className={`text-[11px] tracking-[1.5px] font-medium ${connected ? 'text-tf-success' : 'text-tf-white-muted'}`}>
        {connected ? 'LIVE' : 'OFFLINE'}
      </span>
    </div>
  );
}
