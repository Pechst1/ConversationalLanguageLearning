/** The posters of the games side by side, each at the size of its drawing (300 × 420), to be photographed. */
import React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

import { Affiche } from '@/components/jour/salle/affiches';
import { JEUX } from '@/components/jour/salle/matiere';

// the corners of a poster are round: what shows behind them is the card it is stuck on, as in the back room (salle.css)
const card = { position: 'relative', width: 300, height: 420, overflow: 'hidden', background: '#f8f3e8' } as const;

flushSync(() =>
  createRoot(document.getElementById('app')!).render(
    <div className="av2 jr-app" style={{ display: 'flex', flexWrap: 'wrap', alignContent: 'start', gap: 8 }}>
      {JEUX.map((jeu) => (
        <div key={jeu} id={jeu} style={card}>
          <Affiche jeu={jeu} />
        </div>
      ))}
    </div>,
  ),
);
