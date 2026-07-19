import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert } from 'react-native';
import { useStore, Card, Suit } from '../store/useStore';
import { validateRun, validateAceSet, getCardPlusPoints } from '../utils/scoringEngine';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Results'>;
};

const SUITS: Suit[] = ['Spades', 'Hearts', 'Clubs', 'Diamonds'];

export default function ResultsScreen({ navigation }: Props) {
  const currentScan = useStore((state) => state.currentScan);
  const addHandToHistory = useStore((state) => state.addHandToHistory);
  
  const [unboundCards, setUnboundCards] = useState<Card[]>([]);
  const [validGroups, setValidGroups] = useState<Card[][]>([]);
  const [selectedCardIds, setSelectedCardIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setUnboundCards([...currentScan]);
  }, [currentScan]);

  const toggleSuit = (cardId: string) => {
    setUnboundCards(prev => prev.map(c => {
      if (c.id === cardId) {
        const nextSuitIndex = (SUITS.indexOf(c.suit) + 1) % SUITS.length;
        return { ...c, suit: SUITS[nextSuitIndex] };
      }
      return c;
    }));
  };

  const toggleSelection = (cardId: string) => {
    const newSel = new Set(selectedCardIds);
    if (newSel.has(cardId)) newSel.delete(cardId);
    else newSel.add(cardId);
    setSelectedCardIds(newSel);
  };

  const handleGroup = (type: 'Run' | 'AceSet') => {
    const group = unboundCards.filter(c => selectedCardIds.has(c.id));
    if (group.length === 0) return;

    const validation = type === 'Run' ? validateRun(group) : validateAceSet(group);

    if (validation.valid) {
      setValidGroups([...validGroups, group]);
      setUnboundCards(unboundCards.filter(c => !selectedCardIds.has(c.id)));
      setSelectedCardIds(new Set());
    } else {
      if (typeof window !== 'undefined' && window.alert) {
         window.alert(`Invalid Group: ${validation.error}`);
      } else {
         Alert.alert('Invalid Group', validation.error);
      }
    }
  };

  const calculateFinalScore = () => {
    let score = 0;
    
    // Add points for valid groups
    validGroups.forEach(group => {
      group.forEach(card => {
        score += getCardPlusPoints(card.rank);
      });
    });

    // Penalize unbound Aces
    unboundCards.forEach(card => {
      if (card.rank === 'A') {
        score -= 15;
      } else {
        score += getCardPlusPoints(card.rank);
      }
    });

    return score;
  };

  const handleSaveToHistory = () => {
    addHandToHistory({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      cards: currentScan, // store the original cards
      score: calculateFinalScore(),
    });
    navigation.navigate('Home');
  };

  const renderSuitIcon = (suit: Suit) => {
    switch (suit) {
      case 'Spades': return '♠';
      case 'Hearts': return '♥';
      case 'Clubs': return '♣';
      case 'Diamonds': return '♦';
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Group Your Cards</Text>
      <Text style={styles.subtitle}>Tap a card to select it. Double tap quickly to change suit.</Text>

      <FlatList
        data={unboundCards}
        keyExtractor={(item) => item.id}
        numColumns={4}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => {
          const isSelected = selectedCardIds.has(item.id);
          return (
            <TouchableOpacity 
              style={[styles.cardWrapper, isSelected && styles.selectedCard]}
              onPress={() => toggleSelection(item.id)}
              onLongPress={() => toggleSuit(item.id)}
            >
              <Text style={styles.cardRank}>{item.rank}</Text>
              <Text style={[styles.cardSuit, (item.suit === 'Hearts' || item.suit === 'Diamonds') ? {color: 'red'} : {}]}>
                {renderSuitIcon(item.suit)}
              </Text>
              <TouchableOpacity style={styles.suitButton} onPress={() => toggleSuit(item.id)}>
                <Text style={styles.suitButtonText}>Change</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
      />

      <View style={styles.actions}>
        <TouchableOpacity style={styles.groupButton} onPress={() => handleGroup('Run')}>
          <Text style={styles.groupButtonText}>Make Sequence</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.groupButton} onPress={() => handleGroup('AceSet')}>
          <Text style={styles.groupButtonText}>Make Ace Set</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.scoreContainer}>
        <Text style={styles.scoreLabel}>Groups: {validGroups.length}</Text>
        <Text style={styles.scoreValue}>Total Score: {calculateFinalScore()}</Text>
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSaveToHistory}>
        <Text style={styles.saveButtonText}>Save to History</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 10 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginVertical: 10 },
  subtitle: { color: '#888', textAlign: 'center', marginBottom: 10, fontSize: 12 },
  listContainer: { alignItems: 'center' },
  cardWrapper: {
    backgroundColor: '#fff',
    borderRadius: 8,
    margin: 5,
    width: 65,
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    borderWidth: 3,
    borderColor: 'transparent'
  },
  selectedCard: {
    borderColor: '#00D1B2'
  },
  cardRank: { fontSize: 24, fontWeight: 'bold', color: '#000' },
  cardSuit: { fontSize: 24 },
  suitButton: { marginTop: 5, backgroundColor: '#eee', paddingHorizontal: 5, borderRadius: 3},
  suitButtonText: { fontSize: 10, color: '#333' },
  actions: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 15 },
  groupButton: { backgroundColor: '#333', padding: 12, borderRadius: 8, flex: 1, marginHorizontal: 5, alignItems: 'center'},
  groupButtonText: { color: '#fff', fontWeight: 'bold' },
  scoreContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
    padding: 15,
    backgroundColor: '#1E1E1E',
    borderRadius: 15,
  },
  scoreLabel: { fontSize: 16, color: '#aaa', marginBottom: 5 },
  scoreValue: { fontSize: 32, fontWeight: 'bold', color: '#00D1B2' },
  saveButton: {
    backgroundColor: '#00D1B2',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: { color: '#000', fontSize: 18, fontWeight: 'bold' },
});
