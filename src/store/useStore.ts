import { create } from 'zustand';

export type Suit = 'Spades' | 'Hearts' | 'Clubs' | 'Diamonds';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  id: string; // unique ID so we can handle multiples of the same card in UI
  rank: Rank;
  suit: Suit;
}

export interface ScannedHand {
  id: string;
  date: string;
  cards: Card[];
  score: number;
}

interface AppState {
  history: ScannedHand[];
  currentScan: Card[];
  addHandToHistory: (hand: ScannedHand) => void;
  setCurrentScan: (cards: Card[]) => void;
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
