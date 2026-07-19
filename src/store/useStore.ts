import { create } from 'zustand';

export type CardRank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface ScannedHand {
  id: string;
  date: string;
  cards: CardRank[];
  score: number;
}

interface AppState {
  history: ScannedHand[];
  currentScan: CardRank[];
  addHandToHistory: (hand: ScannedHand) => void;
  setCurrentScan: (cards: CardRank[]) => void;
  clearHistory: () => void;
}

export const useStore = create<AppState>((set) => ({
  history: [],
  currentScan: [],
  addHandToHistory: (hand) =>
    set((state) => ({ history: [hand, ...state.history] })),
  setCurrentScan: (cards) => set({ currentScan: cards }),
  clearHistory: () => set({ history: [] }),
}));
