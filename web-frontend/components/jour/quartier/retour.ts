/**
 * Le quartier · the way back. Where the quarter is the start page, the games and the journeys are places one has walked
 * to, and the three tabs at their foot (`Lieux.tsx`) become one way: back into the quarter. Null, and nothing changes.
 */
import { createContext } from 'react';

export const RetourContext = createContext<(() => void) | null>(null);
