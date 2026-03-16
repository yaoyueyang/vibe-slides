import { memo } from 'react';

/**
 * Memoized ASCII 块。animate-pulse 仅在 enablePulse 为 true 时开启（如打字机结束后），
 * 避免与打字机同时触发重绘，兼顾效果与性能。
 */
export const AsciiBlock = memo(function AsciiBlock({
  ascii,
  enablePulse = true,
}: {
  ascii: string;
  enablePulse?: boolean;
}) {
  return (
    <pre
      className={`relative font-mono font-bold text-[var(--accent-green-glow)] text-[24px] leading-[24px] mb-10 whitespace-pre w-fit max-w-[min(100%,72rem)] ${enablePulse ? 'animate-pulse' : ''}`}
      style={{
        transform: 'scaleY(1.4) scaleX(0.95)',
        transformOrigin: 'left top',
        marginBottom: 'calc(2.5rem + 10%)',
        textShadow: '0 0 24px rgba(34,197,94,0.85)',
        contain: 'paint',
      }}
    >
      {ascii}
    </pre>
  );
});
