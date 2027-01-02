/** Le quartier · where somebody comes back to: before the house, to a place in the quarter, or into the flat. */
export type Ankunft = { art: 'heim'; /** an episode has just been played: its window opens */ fenster?: boolean } | { art: 'ort'; id: string } | { art: 'wohnung' };
export const ANFANG_ORT: Ankunft = { art: 'heim' };
