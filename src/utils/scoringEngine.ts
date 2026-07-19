import { Card, Rank } from '../store/useStore';

const rankToValue = (rank: Rank): number => {
  switch (rank) {
    case 'A': return 1; // Or 14, but Ace is special handled
    case '2': return 2;
    case '3': return 3;
    case '4': return 4;
    case '5': return 5;
    case '6': return 6;
    case '7': return 7;
    case '8': return 8;
    case '9': return 9;
    case '10': return 10;
    case 'J': return 11;
    case 'Q': return 12;
    case 'K': return 13;
    default: return 0;
  }
};

export const validateRun = (group: Card[]): { valid: boolean; error?: string } => {
  // CHECK 1: Are there 3 or more cards?
  if (group.length < 3) {
    return { valid: false, error: 'A sequence must have at least 3 cards.' };
  }

  // CHECK 2: Does the group contain an Ace (A)?
  const hasAce = group.some(card => card.rank === 'A');
  if (hasAce) {
    return { valid: false, error: 'Aces cannot be used in runs.' };
  }

  // CHECK 3: Do all cards share the exact same suit?
  const firstSuit = group[0].suit;
  const sameSuit = group.every(card => card.suit === firstSuit);
  if (!sameSuit) {
    return { valid: false, error: 'All cards in a sequence must share the same suit.' };
  }

  // CHECK 4: Sorted numerically, is the difference between each consecutive card exactly 1?
  const sortedCards = [...group].sort((a, b) => rankToValue(a.rank) - rankToValue(b.rank));
  for (let i = 0; i < sortedCards.length - 1; i++) {
    if (rankToValue(sortedCards[i + 1].rank) - rankToValue(sortedCards[i].rank) !== 1) {
      return { valid: false, error: 'The cards must be in consecutive order.' };
    }
  }

  return { valid: true };
};

export const validateAceSet = (group: Card[]): { valid: boolean; error?: string } => {
  // Are they all Aces?
  if (!group.every(card => card.rank === 'A')) {
    return { valid: false, error: 'This group contains cards other than Aces.' };
  }

  // Length 3 or 4
  if (group.length < 3 || group.length > 4) {
    return { valid: false, error: 'An Ace set must contain exactly 3 or 4 Aces.' };
  }

  // Different suits?
  const suits = new Set(group.map(c => c.suit));
  if (suits.size !== group.length) {
    return { valid: false, error: 'An Ace set must contain Aces of different suits.' };
  }

  return { valid: true };
};

// Calculates base point value for a single card (assuming it is part of a VALID group)
export const getCardPlusPoints = (rank: Rank): number => {
  if (rank === 'A') return 15;
  if (['K', 'Q', 'J', '10'].includes(rank)) return 10;
  return parseInt(rank) || 0; // for 2-9
};

/**
 * Legacy general calculation - you will need to replace this with 
 * a UI-driven grouping calculation where only valid groups are summed 
 * and unbound Aces get -15.
 */
export const calculateLegacyScore = (cards: Card[]): number => {
  // We keep this temporarily so the app doesn't break before ResultsScreen is updated
  return cards.reduce((total, card) => total + getCardPlusPoints(card.rank), 0);
};
