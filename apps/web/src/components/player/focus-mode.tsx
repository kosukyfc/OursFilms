'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';

interface FocusModeProps {
  onExit: () => void;
}

export function FocusMode({ onExit }: FocusModeProps) {
  const [showExitPrompt, setShowExitPrompt] = useState(false);
  const [pin, setPin] = useState('');

  // Prevent tab switching
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Bring back focus
        window.focus();
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const handleExit = () => {
    setShowExitPrompt(true);
  };

  return (
    <>
      {/* Focus mode indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute top-4 right-4 flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-full text-xs text-zinc-300"
      >
        <Lock size={12} />
        Focus Mode
        <button
          onClick={handleExit}
          className="ml-1 text-netflix-red hover:text-red-400 transition-colors"
        >
          Exit
        </button>
      </motion.div>

      {/* Exit confirmation */}
      {showExitPrompt && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-netflix-dark-gray rounded-lg p-8 max-w-sm w-full mx-4 text-center">
            <Lock size={32} className="mx-auto mb-4 text-netflix-red" />
            <h3 className="text-xl font-semibold mb-2">Exit Focus Mode?</h3>
            <p className="text-zinc-400 text-sm mb-6">
              Focus mode keeps you immersed. Are you sure you want to exit?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowExitPrompt(false)}
                className="flex-1 border border-zinc-600 text-white py-2 rounded hover:bg-zinc-800 transition-colors"
              >
                Stay
              </button>
              <button
                onClick={() => { setShowExitPrompt(false); onExit(); }}
                className="flex-1 bg-netflix-red text-white py-2 rounded hover:bg-netflix-red-hover transition-colors"
              >
                Exit
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
}
