/** Le cabinet · a sheet laid over the scene (the back of a picture, a paper to read): it takes the keyboard, and gives it back. */
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type Props = { nom: string; /** a paper to be read */ lecture?: boolean; onFermer: () => void; children: React.ReactNode };

/** It covers the whole screen, wherever it was asked for: a stage clips and a journey scrolls, so it is hung outside of both. */
export function Feuille(props: Props) {
  const ici = useRef<HTMLSpanElement>(null);
  const [hote, setHote] = useState<Element | null>(null);
  useEffect(() => { const el = ici.current; if (el) setHote(el.closest('.mv') ?? el.closest('.cb-reise')?.parentElement ?? el.parentElement); }, []);
  return <><span ref={ici} hidden />{hote ? createPortal(<Ouverte {...props} />, hote) : null}</>;
}

function Ouverte({ nom, lecture, onFermer, children }: Props) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const avant = document.activeElement as HTMLElement | null;
    el.current?.focus({ preventScroll: true });
    return () => { if (avant?.isConnected) avant.focus({ preventScroll: true }); };
  }, []);
  const touche = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); onFermer(); return; }
    if (e.key !== 'Tab') return;
    const la = Array.from(el.current?.querySelectorAll<HTMLElement>('a[href], button, summary') ?? []);
    const [premier, dernier] = [la[0], la[la.length - 1]];
    if (!premier) return;
    const ici = document.activeElement;
    if (e.shiftKey && (ici === premier || ici === el.current)) { e.preventDefault(); dernier.focus(); } else if (!e.shiftKey && ici === dernier) { e.preventDefault(); premier.focus(); }
  };
  return (
    <div className={`cb-dos${lecture ? ' cb-lecture' : ''}`} role="dialog" aria-modal="true" aria-label={nom} onKeyDown={touche} onClick={(e) => { e.stopPropagation(); onFermer(); }}>
      <div ref={el} tabIndex={-1} onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}
