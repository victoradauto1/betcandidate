import { motion } from "framer-motion";


export default function AnimatedTitle({ text }) {
  return (
    <motion.h1
      className="text-3xl font-bold text-center"
      animate={{
        x: ["-50px", "50px", "-50px"],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        repeatType: "loop",
        ease: "easeInOut",
      }}
    >
      {text}
    </motion.h1>
  );
}
