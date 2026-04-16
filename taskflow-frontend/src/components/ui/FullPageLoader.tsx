import { motion } from 'framer-motion';

export default function FullPageLoader() {
  return (
    <div className="fixed inset-0 z-40 bg-tf-black flex items-center justify-center">
      <motion.div
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        className="text-label tracking-[6px] text-tf-white text-center"
      >
        TASKFLOW
      </motion.div>
    </div>
  );
}
