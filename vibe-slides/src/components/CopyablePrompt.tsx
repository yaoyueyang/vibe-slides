import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check } from 'lucide-react';

export function CopyablePrompt({ text, isMinimized }: { text: string; isMinimized: boolean }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [text]);

  if (isMinimized) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      onClick={handleCopy}
      className="group relative mt-4 mb-2 cursor-pointer rounded-lg border border-[var(--window-border)] bg-[var(--ui-bg-prompt)] px-6 py-5 font-mono text-[1.1rem] leading-relaxed text-[var(--text-muted)] transition-all hover:bg-[var(--window-bg)] hover:border-[var(--window-border-hover)] hover:text-[var(--text-primary)]"
    >
      <div className="flex items-start gap-4">
        <span className="shrink-0 select-none text-[var(--accent-green)]">{"$"}</span>
        <span className="flex-1 break-words">{text}</span>
        <span className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100">
          <AnimatePresence mode="wait">
            {copied ? (
              <motion.span
                key="check"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex items-center"
              >
                <Check className="h-5 w-5 text-[var(--accent-green)]" />
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex items-center"
              >
                <Copy className="h-5 w-5 text-[var(--text-dim)] hover:text-[var(--text-primary)]" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </div>
      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -top-10 right-0 rounded bg-[var(--ui-toast-bg)] border border-[var(--window-border-hover)] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] shadow-lg"
          >
            Copied
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
