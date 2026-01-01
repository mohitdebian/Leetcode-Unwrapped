import React from 'react';
import { motion } from 'framer-motion';

interface SlideLayoutProps {
  children: React.ReactNode;
  bgClass?: string;
}

const SlideLayout: React.FC<SlideLayoutProps> = ({ children, bgClass = 'bg-black' }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5 }}
      className={`absolute inset-0 flex flex-col items-center justify-center p-6 text-center overflow-hidden ${bgClass}`}
    >
      {children}
    </motion.div>
  );
};

export default SlideLayout;
