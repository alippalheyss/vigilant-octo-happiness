import { Card, Rank } from '../store/useStore';

const VALID_RANKS = new Set(['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']);

/**
 * Parses OCR recognized blocks and returns a list of unique cards detected.
 * Since standard text OCR struggles heavily with tiny suit symbols, we default
 * all detected cards to Spades. The user will need to correct suits in the Results UI.
 */
export const extractRanksFromText = (detectedTexts: string[]): Card[] => {
  const detectedCards: Card[] = [];

  detectedTexts.forEach(text => {
    const matches = text.toUpperCase().match(/\b(A|K|Q|J|10|[2-9])\b/g);
    
    if (matches) {
      matches.forEach(match => {
        if (VALID_RANKS.has(match)) {
          detectedCards.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            rank: match as Rank,
            suit: 'Spades' // Default suit, user must correct it
          });
        }
      });
    }
  });

  return detectedCards;
};
