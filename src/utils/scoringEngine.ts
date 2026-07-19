import { CardRank } from '../store/useStore';

export const calculateScore = (cards: CardRank[]): number => {
  return cards.reduce((total, card) => {
    switch (card) {
      case 'A':
        return total + 15;
      case 'K':
      case 'Q':
      case 'J':
      case '10':
        return total + 10;
      case '9':
        return total + 9;
      case '8':
        return total + 8;
      case '7':
        return total + 7;
      case '6':
        return total + 6;
      case '5':
        return total + 5;
      case '4':
        return total + 4;
      case '3':
        return total + 3;
      case '2':
        return total + 2;
      default:
        return total;
    }
  }, 0);
};
