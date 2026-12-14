import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';

export interface GalleryItem {
  id: string;
  title: string;
  image: string;
  alt: string;
  summary: string;
}

const SPRING = { type: 'spring' as const, stiffness: 380, damping: 34 };

export function RevealCard({ index = 0, children }: { index?: number; children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  return (
    <m.div
      initial={hydrated ? { opacity: 0, y: 14 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1], delay: Math.min(index % 4, 3) * 0.045 }}
    >
      {children}
    </m.div>
  );
}

export function GalleryWithSharedDetail({ items }: { items: GalleryItem[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const lastOpenedIdRef = useRef<string | null>(null);
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const selected = items.find((item) => item.id === selectedId) ?? null;

  const openItem = (id: string) => {
    lastOpenedIdRef.current = id;
    setSelectedId(id);
  };

  const closeDetail = () => {
    const restoreId = lastOpenedIdRef.current;
    setSelectedId(null);
    requestAnimationFrame(() => {
      if (restoreId) triggerRefs.current.get(restoreId)?.focus();
    });
  };

  useEffect(() => {
    if (!selected) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDetail();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <LayoutGroup>
          <ul className="card-grid">
            {items.map((item, idx) => {
              const isSelected = selectedId === item.id;
              return (
                <li key={item.id} className="card-slot">
                  {isSelected ? (
                    <div className="card-placeholder" aria-hidden="true" />
                  ) : (
                    <RevealCard index={idx}>
                      <m.article layoutId={`card-${item.id}`} transition={SPRING} className="grid-card">
                        <button
                          type="button"
                          ref={(el) => {
                            if (el) triggerRefs.current.set(item.id, el);
                            else triggerRefs.current.delete(item.id);
                          }}
                          onClick={() => openItem(item.id)}
                        >
                          <m.img layoutId={`media-${item.id}`} src={item.image} alt={item.alt} transition={SPRING} />
                          <m.span layout="position">{item.title}</m.span>
                        </button>
                      </m.article>
                    </RevealCard>
                  )}
                </li>
              );
            })}
          </ul>

          <AnimatePresence>
            {selected && (
              <div className="detail-backdrop" onClick={closeDetail}>
                <m.section
                  key={selected.id}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={`detail-title-${selected.id}`}
                  layoutId={`card-${selected.id}`}
                  transition={SPRING}
                  className="detail-panel"
                  onClick={(e) => e.stopPropagation()}
                >
                  <m.img layoutId={`media-${selected.id}`} src={selected.image} alt={selected.alt} transition={SPRING} />
                  <m.h2 layout="position" id={`detail-title-${selected.id}`}>{selected.title}</m.h2>
                  <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
                    <p>{selected.summary}</p>
                    <button ref={closeBtnRef} type="button" onClick={closeDetail}>Close</button>
                  </m.div>
                </m.section>
              </div>
            )}
          </AnimatePresence>
        </LayoutGroup>
      </MotionConfig>
    </LazyMotion>
  );
}
