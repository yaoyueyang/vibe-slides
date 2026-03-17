import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2, Minus } from 'lucide-react';
import slides from './data/slides.json';
import { CopyablePrompt } from './components/CopyablePrompt';
import { AsciiBlock } from './components/AsciiBlock';

// 背景媒体：从 src/media 目录导入，避免直接从 public 导入触发 Vite 警告
const mediaModules = import.meta.glob<string>('./media/*.{png,jpg,jpeg,webp,gif,mp4,webm,mov}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const ALL_MEDIA = Object.values(mediaModules);

function App() {
  const [isMinimized, setIsMinimized] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeImage, setActiveImage] = useState<number | null>(null);
  const [hoveredMediaId, setHoveredMediaId] = useState<number | null>(null);
  const [typedCmd, setTypedCmd] = useState('');
  const [mediaAspectMap, setMediaAspectMap] = useState<Record<string, number>>({});

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => Math.min(prev + 1, slides.length - 1));
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => Math.max(prev - 1, 0));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        prevSlide();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide]);

  const currentSlideData = slides[currentSlide];

  const dynamicBackgroundMedia = useMemo(() => {
    const count = ALL_MEDIA.length;
    if (!count) return [];

    // 四个角的“吸附中心”，从中心向四角发散；保留一个中心媒体
    const QUADRANT_CENTERS = [
      { top: 22, left: 22 },
      { top: 22, left: 78 },
      { top: 78, left: 22 },
      { top: 78, left: 78 },
    ];
    const CLUSTERS = QUADRANT_CENTERS.length;
    const BASE_RADIUS_VW = 6;   // 离角落中心的起始距离
    const RADIUS_STEP_VW = 6;   // 每层向外扩散的步长

    const result: { id: number; src: string; type: string; top: string; left: string; rotate: number }[] = [];

    // 1. 中心永远放第一张（或唯一一张）
    const centerSrc = ALL_MEDIA[0] as string;
    const centerIsVideo = /\.(mp4|webm|mov)$/i.test(centerSrc);
    result.push({
      id: 1,
      src: centerSrc,
      type: centerIsVideo ? 'video' : 'image',
      top: '50%',
      left: '50%',
      rotate: 0,
    });

    if (count === 1) return result;

    // 2. 剩余的从索引 1 开始，向四个角发散
    for (let idx = 1; idx < count; idx++) {
      const src = ALL_MEDIA[idx] as string;
      const clusterIndex = (idx - 1) % CLUSTERS;
      const clusterCenter = QUADRANT_CENTERS[clusterIndex];

      // 同一角落内按“同心圆 + 角度抖动”扩散，避免完全重叠
      const layer = Math.floor((idx - 1) / CLUSTERS); // 离角落中心第几层
      const baseRadius = BASE_RADIUS_VW + layer * RADIUS_STEP_VW;
      const baseAngle = (idx * 57) % 360;       // 打散角度

      const jitterAngle = (idx * 19) % 14 - 7;  // -7° ~ +7°
      const jitterRadius = ((idx * 31) % 6) - 3; // -3 ~ +3 vw

      const angleRad = ((baseAngle + jitterAngle) * Math.PI) / 180;
      const radius = baseRadius + jitterRadius;

      let top = clusterCenter.top + radius * Math.sin(angleRad);
      let left = clusterCenter.left + radius * Math.cos(angleRad);

      // clamp 一下，避免跑出可视区域太多（这里 top/left 表示图片中心）
      top = Math.min(88, Math.max(12, top));
      left = Math.min(92, Math.max(8, left));

      const rotate = ((idx * 19) % 16) - 8; // -8° ~ +8°
      const isVideo = /\.(mp4|webm|mov)$/i.test(src);

      result.push({
        id: idx + 1,
        src,
        type: isVideo ? 'video' : 'image',
        top: `${top}%`,
        left: `${left}%`,
        rotate,
      });
    }

    return result;
  }, []);

  useEffect(() => {
    const cmd = currentSlideData?.cmd;
    if (!cmd) {
      setTypedCmd('');
      return;
    }
    setTypedCmd('');
    let i = 0;
    let intervalId: ReturnType<typeof setInterval> | undefined;
    const startTimeoutId = setTimeout(() => {
      intervalId = setInterval(() => {
        i++;
        setTypedCmd(cmd.substring(0, i));
        if (i >= cmd.length) {
          clearInterval(intervalId);
          intervalId = undefined;
        }
      }, 50);
    }, 150);
    return () => {
      clearTimeout(startTimeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [currentSlideData?.cmd]);

  const handleWindowClick = useCallback(() => {
    if (isMinimized) setIsMinimized(false);
  }, [isMinimized]);

  const handleHeaderClick = (e: React.MouseEvent) => e.stopPropagation();
  const updateMediaAspect = useCallback((src: string, width: number, height: number) => {
    if (!width || !height) return;
    const ratio = width / height;
    setMediaAspectMap((prev) => {
      if (prev[src] === ratio) return prev;
      return { ...prev, [src]: ratio };
    });
  }, []);

  return (
    <div className="w-screen h-screen overflow-hidden flex items-center justify-center relative bg-[var(--deck-bg)] text-[var(--deck-text)] font-sans selection:bg-[var(--deck-selection-bg)] selection:text-white">
      <div className="noise-bg opacity-20" aria-hidden="true" />

      {/* Background/Desktop Content — 装饰层 */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" aria-hidden="true">
        {/* 终端风格：网格、扫描线、外框与角标 */}
        <div className="terminal-grid" />
        <div className="terminal-scanlines" />
        <div className="terminal-frame">
          <div className="terminal-corner terminal-corner-tl">+</div>
          <div className="terminal-corner terminal-corner-tr">+</div>
          <div className="terminal-corner terminal-corner-bl">+</div>
          <div className="terminal-corner terminal-corner-br">+</div>
        </div>
      </div>

      <motion.div
        className={`absolute inset-0 bg-black/60 backdrop-blur-md z-[100] ${activeImage !== null ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: activeImage !== null ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        onClick={() => setActiveImage(null)}
      />
      
      {/* 散落的媒体 */}
      {dynamicBackgroundMedia.map((media: { id: number; src: string; type: string; top: string; left: string; rotate: number }, index: number) => {
        const isActive = activeImage === media.id;
        const isHovered = hoveredMediaId === media.id;
        const topNum = parseFloat(media.top);
        const leftNum = parseFloat(media.left);
        // deck 最小化时往中心收拢，最大化时略向外发散
        const pull = isMinimized ? 0.72 : 1.12;
        const displayTop = media.id === 1 ? 50 : 50 + (topNum - 50) * pull;
        const displayLeft = media.id === 1 ? 50 : 50 + (leftNum - 50) * pull;
        const ratio = mediaAspectMap[media.src] ?? (media.type === 'video' ? 16 / 9 : 4 / 3);
        const isPortrait = ratio < 1;
        const isSquare = ratio >= 0.85 && ratio <= 1.15;
        const thumbWidth = isPortrait ? '200px' : isSquare ? '220px' : '300px';
        const expandedWidth = isPortrait ? 'min(52vw, 620px)' : 'min(86vw, 1200px)';
        const objectFitClass =
          media.type === 'video'
            ? 'object-cover'
            : isActive || isPortrait
              ? 'object-contain'
              : 'object-cover';
        const commonProps = {
          key: media.id,
          src: media.src,
          className: `absolute shadow-[0_8px_30px_rgb(0,0,0,0.12)] rounded-xl ${
            isActive ? 'border-0' : 'border-8'
          } border-[var(--media-border-color,white)] ${objectFitClass} cursor-pointer origin-center bg-black/20`,
          style: {
            maxHeight: isActive
              ? '88vh'
              : isPortrait
                ? '340px'
                : isSquare
                  ? '260px'
                  : '300px',
          },
          initial: { x: '-50%', y: '-50%' },
          animate: {
            top: isActive ? '50%' : `${displayTop}%`,
            left: isActive ? '50%' : `${displayLeft}%`,
            x: '-50%',
            y: '-50%',
            width: isActive ? expandedWidth : thumbWidth,
            rotate: isActive ? 0 : (isHovered ? 0 : media.rotate),
            scale: isActive ? 1 : (isHovered ? 1.08 : 1),
            zIndex: isActive ? 120 : 10 + (index % 5),
            boxShadow: isActive ? "0 40px 80px -20px rgba(0, 0, 0, 0.5)" : "0 8px 30px rgb(0,0,0,0.12)",
          },
          transition: { type: "spring" as const, stiffness: 250, damping: 25 },
          onClick: () => setActiveImage(isActive ? null : media.id),
          onHoverStart: () => setHoveredMediaId(media.id),
          onHoverEnd: () => setHoveredMediaId(null),
        };

        if (media.type === 'video') {
          return (
            <motion.video
              {...commonProps}
              autoPlay
              loop
              muted={!isActive} // 放大时取消静音
              controls={isActive} // 放大时显示控制条
              playsInline
              onLoadedMetadata={(e) => {
                const el = e.currentTarget;
                updateMediaAspect(media.src, el.videoWidth, el.videoHeight);
              }}
            />
          );
        }

        return (
          <motion.img
            {...commonProps}
            alt="Desktop scatter"
            onLoad={(e) => {
              const el = e.currentTarget;
              updateMediaAspect(media.src, el.naturalWidth, el.naturalHeight);
            }}
          />
        );
      })}

      {/* Floating Mac Window */}
      <div className={`absolute inset-0 p-[2vh] flex ${isMinimized ? 'items-end justify-start' : 'items-center justify-center'} pointer-events-none z-[80]`}>
        <motion.div
          layout
          onClick={handleWindowClick}
          role={isMinimized ? 'button' : undefined}
          tabIndex={isMinimized ? 0 : undefined}
          onKeyDown={isMinimized ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIsMinimized(false); } } : undefined}
          className={`bg-[var(--window-bg-95)] backdrop-blur-xl rounded-xl shadow-[0_0_50px_rgba(56,189,248,0.08),0_24px_80px_-24px_rgba(0,0,0,0.9)] border-2 border-[var(--window-border)] overflow-hidden flex flex-col pointer-events-auto origin-center ${!isMinimized ? 'min-h-[800px]' : 'gap-1 cursor-pointer'}`}
          initial={false}
          animate={{
            width: isMinimized ? 340 : 1280,
            height: isMinimized ? 220 : 840,
          }}
          transition={{ type: "spring", stiffness: 200, damping: 25, mass: 1 }}
        >
          {/* Mac Window Header — 点击不触发整窗放大 */}
          <div className="h-12 bg-[var(--window-header-bg)] border-b-2 border-[var(--window-header-border)] flex items-center px-4 shrink-0" onClick={handleHeaderClick}>
            <div className="flex gap-2.5">
              <button type="button" className="w-3.5 h-3.5 rounded-full bg-[var(--mac-red)] hover:bg-[var(--mac-red-hover)] border border-[var(--mac-red-hover)]/20 transition-colors shadow-sm" aria-label="Close" />
              <button
                type="button"
                aria-label="Minimize"
                className="w-3.5 h-3.5 rounded-full bg-[var(--mac-yellow)] hover:bg-[var(--mac-yellow-hover)] border border-[var(--mac-yellow-hover)]/20 transition-colors flex items-center justify-center group shadow-sm"
                onClick={(e) => { e.stopPropagation(); setIsMinimized(true); }}
              >
                <Minus className="w-2.5 h-2.5 text-yellow-900 opacity-0 group-hover:opacity-100" />
              </button>
              <button
                type="button"
                aria-label="Maximize"
                className="w-3.5 h-3.5 rounded-full bg-[var(--mac-green)] hover:bg-[var(--mac-green-hover)] border border-[var(--mac-green-hover)]/20 transition-colors flex items-center justify-center group shadow-sm"
                onClick={(e) => { e.stopPropagation(); setIsMinimized(false); }}
              >
                <Maximize2 className="w-2.5 h-2.5 text-green-900 opacity-0 group-hover:opacity-100" />
              </button>
            </div>
            <div className="mx-auto font-mono text-[13px] text-[var(--text-muted)] tracking-wider opacity-80">
              {isMinimized ? "[BASH]" : "root@TTS:~/vibe-coding-deck"}
            </div>
            <div className="w-[54px]" />
          </div>

          {/* 内容区：可滚动 | 导航贴底 */}
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden" data-minimized={isMinimized}>
            <div className={`flex-1 flex flex-col min-h-0 ${isMinimized ? 'overflow-hidden' : 'overflow-y-auto justify-center'}`}>
              <main
                className={`flex flex-col text-left ${isMinimized ? 'justify-start mx-2 min-h-0 overflow-hidden flex-1' : 'justify-center mx-12 w-fit py-8'}`}
                aria-label="Slide content"
              >
                {/* Section: 终端行 (cmd + ascii) */}
                <section data-region="terminal" className={isMinimized ? 'flex-1 min-h-0 overflow-hidden' : ''}>
                  {currentSlideData.cmd && (
                    <div
                      className={`text-xl flex items-center flex-nowrap shrink-0 ${isMinimized ? 'mb-1 min-w-0 overflow-hidden' : 'mb-10'}`}
                      style={{ whiteSpace: isMinimized ? 'nowrap' : 'nowrap' }}
                    >
                      <span className="text-[var(--accent-green)] font-mono font-bold mr-3 shrink-0">➜</span>
                      <span className="text-[var(--accent-blue)] font-mono font-bold mr-3 shrink-0" style={{ whiteSpace: 'nowrap' }}>vibe-coding-deck</span>
                      <span className={`text-[var(--text-primary)] font-mono ${isMinimized ? 'min-w-0 truncate' : 'shrink-0'}`} style={{ whiteSpace: isMinimized ? 'nowrap' : 'pre' }}>{typedCmd}</span>
                      <span className="inline-block w-2.5 h-5 bg-[var(--text-primary)] animate-pulse ml-1 align-middle shrink-0" />
                    </div>
                  )}
                  {currentSlideData.ascii && !isMinimized && (
                    <AsciiBlock
                      ascii={currentSlideData.ascii}
                      enablePulse={!currentSlideData.cmd || typedCmd === currentSlideData.cmd}
                    />
                  )}
                </section>

                {/* Section: 标题块 */}
                <section data-region="heading" className={isMinimized ? '' : 'mb-8'}>
                  {currentSlideData.title && (
                    <h2
                      className={`font-mono text-[var(--accent-green)] tracking-tight leading-tight font-bold ${isMinimized ? 'text-base mb-1' : 'text-[3rem] mb-12 flex items-center gap-4'}`}
                    >
                      <span className="text-[var(--accent-blue)] font-normal opacity-50 text-[2rem] select-none">{"{"}</span>
                      {currentSlideData.title}
                      <span className="text-[var(--accent-blue)] font-normal opacity-50 text-[2rem] select-none">{"}_"}</span>
                    </h2>
                  )}
                  {currentSlideData.subtitle && (
                    <div className={`flex items-start font-mono text-[var(--text-secondary)] ${isMinimized ? 'mb-1 text-xs' : 'mb-8 text-[1.5rem]'}`}>
                      <span className="text-[var(--accent-yellow)] mr-4 select-none opacity-80">{"|—>"}</span>
                      <span className="font-bold text-[var(--text-white)]">
                        {currentSlideData.subtitle}
                      </span>
                    </div>
                  )}
                </section>

                {/* Section: 正文 (items 保持与 Markdown 一致顺序) */}
                <section data-region="body">
                  {(() => {
                    const items = (currentSlideData as { items?: { type: string; text: string }[] } | undefined)?.items;
                    if (!items?.length) return null;
                    return (
                      <div className={`flex flex-col leading-relaxed w-full font-mono text-[var(--text-secondary)] ${isMinimized ? 'gap-1 text-xs' : 'gap-6 text-[1.25rem]'}`}>
                        {items.map((item, idx) =>
                          item.type === "point" ? (
                            <div key={`item-${idx}`} className="flex items-start">
                              <span className="mr-4 select-none text-[var(--accent-green)] opacity-70">{"·"}</span>
                              <span className="text-[var(--text-muted)]">{item.text}</span>
                            </div>
                          ) : (
                            <div key={`item-${idx}`} className={isMinimized ? "gap-1" : "gap-4"}>
                              <CopyablePrompt text={item.text} isMinimized={isMinimized} />
                            </div>
                          )
                        )}
                      </div>
                    );
                  })()}
                </section>
              </main>
            </div>

            {/* Navigation — 始终贴底，非最小化时显示 */}
            {!isMinimized && (
              <nav
                className="flex justify-center items-center gap-6 shrink-0 border-t-2 border-[var(--window-border)] pt-5 pb-5 px-8"
                aria-label="Slide navigation"
              >
                <button
                  type="button"
                  onClick={prevSlide}
                  disabled={currentSlide === 0}
                  className="p-2 rounded-md hover:bg-[var(--ui-bg-hover)] text-[var(--text-dim)] hover:text-[var(--text-primary)] disabled:opacity-20 disabled:hover:bg-transparent transition-all border border-transparent hover:border-[var(--window-border-hover)]"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={2} />
                </button>
                <div className="flex items-center gap-3 font-mono text-[var(--text-dim)] text-[13px] select-none tracking-widest min-w-[80px] justify-center" aria-live="polite">
                  <span className="text-[var(--accent-green)]">{String(currentSlide + 1).padStart(2, '0')}</span>
                  <span className="text-[var(--text-subtle)] opacity-50">/</span>
                  <span>{String(slides.length).padStart(2, '0')}</span>
                </div>
                <button
                  type="button"
                  onClick={nextSlide}
                  disabled={currentSlide === slides.length - 1}
                  className="p-2 rounded-md hover:bg-[var(--ui-bg-hover)] text-[var(--text-dim)] hover:text-[var(--text-primary)] disabled:opacity-20 disabled:hover:bg-transparent transition-all border border-transparent hover:border-[var(--window-border-hover)]"
                  aria-label="Next slide"
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={2} />
                </button>
              </nav>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default App;
