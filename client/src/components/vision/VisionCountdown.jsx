import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function VisionCountdown({ onComplete }) {
  const [count, setCount] = useState(3);

  useEffect(() => {
    if (count === 0) {
      const id = setTimeout(() => onComplete(), 500);
      return () => clearTimeout(id);
    }

    const id = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [count, onComplete]);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-ft-bg/80 backdrop-blur-sm rounded-2xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={count}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="text-center select-none"
        >
          {count > 0 ? (
            <div
              className="text-9xl font-display font-bold text-ft-text"
              style={{
                textShadow:
                  "0 0 40px rgba(255,106,57,0.5), 0 0 80px rgba(245,166,35,0.3)",
              }}
            >
              {count}
            </div>
          ) : (
            <div
              className="text-8xl font-extrabold"
              style={{
                background: "linear-gradient(135deg, #ff6a39, #f5a623)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter: "drop-shadow(0 0 30px rgba(255,106,57,0.4))",
              }}
            >
              GO!
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
