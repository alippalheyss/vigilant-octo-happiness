import { CardRank } from '../store/useStore';

const VALID_RANKS = new Set(['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']);

/**
 * Parses OCR recognized blocks and returns a list of unique card ranks detected.
 * In a real scenario, you'd filter out noise, handle layout, and prevent reading 
 * the same card multiple times by using bounding box locations. 
 * This simplified version just extracts valid ranks.
 */
export const extractRanksFromText = (detectedTexts: string[]): CardRank[] => {
  const detectedCards: CardRank[] = [];

  detectedTexts.forEach(text => {
    // OCR often misreads or concatenates things, e.g. "A♠" or "10♥️"
    // Let's do a simple regex extraction
    const matches = text.toUpperCase().match(/\b(A|K|Q|J|10|[2-9])\b/g);
    
    if (matches) {
      matches.forEach(match => {
        if (VALID_RANKS.has(match)) {
          detectedCards.push(match as CardRank);
        }
      });
    }
  });

  // Depending on the hand size and logic, you might want to de-duplicate based on bounding boxes.
  // For now, return what we found.
  return detectedCards;
};
