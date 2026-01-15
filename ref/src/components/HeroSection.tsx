import { motion } from 'framer-motion';

export const HeroSection = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="text-center mb-10"
    >
      <motion.div
        className="inline-block mb-3"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <span className="text-5xl md:text-6xl">🚀</span>
      </motion.div>
      
      <h1 className="text-3xl md:text-4xl font-bold mb-3 text-foreground">
        Angle Multiplier
      </h1>
      
      <p className="text-base md:text-lg text-muted-foreground max-w-lg mx-auto">
        Transform any product into{' '}
        <span className="text-foreground font-medium">6 powerful marketing angles</span>{' '}
        using AI
      </p>
    </motion.div>
  );
};