import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, TextInput } from 'react-native';
import { useStore, CardRank } from '../store/useStore';
import { calculateScore } from '../utils/scoringEngine';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Results'>;
};

export default function ResultsScreen({ navigation }: Props) {
  const currentScan = useStore((state) => state.currentScan);
  const addHandToHistory = useStore((state) => state.addHandToHistory);
  
  const [editableCards, setEditableCards] = useState<CardRank[]>([]);
  const [totalScore, setTotalScore] = useState(0);

  useEffect(() => {
    setEditableCards([...currentScan]);
  }, [currentScan]);

  useEffect(() => {
    setTotalScore(calculateScore(editableCards));
  }, [editableCards]);

  const handleUpdateCard = (index: number, val: string) => {
    const uppercaseVal = val.toUpperCase();
    const newCards = [...editableCards];
    // In a real app we'd want a picker or validation to ensure it's a valid CardRank
    newCards[index] = uppercaseVal as CardRank; 
    setEditableCards(newCards);
  };

  const handleSaveToHistory = () => {
    addHandToHistory({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      cards: editableCards,
      score: totalScore,
    });
    navigation.navigate('Home');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Final Hand</Text>
      
      <Text style={styles.subtitle}>You can tap a card to correct it if the scanner made a mistake.</Text>

      <FlatList
        data={editableCards}
        keyExtractor={(item, idx) => idx.toString()}
        numColumns={3}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item, index }) => (
          <View style={styles.cardWrapper}>
            <TextInput
              style={styles.cardInput}
              value={item}
              onChangeText={(val) => handleUpdateCard(index, val)}
              maxLength={2}
              selectTextOnFocus
            />
          </View>
        )}
      />

      <View style={styles.scoreContainer}>
        <Text style={styles.scoreLabel}>Total Score:</Text>
        <Text style={styles.scoreValue}>{totalScore}</Text>
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSaveToHistory}>
        <Text style={styles.saveButtonText}>Save to History</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginVertical: 10 },
  subtitle: { color: '#888', textAlign: 'center', marginBottom: 20 },
  listContainer: { alignItems: 'center' },
  cardWrapper: {
    backgroundColor: '#fff',
    borderRadius: 8,
    margin: 10,
    width: 60,
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  cardInput: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
    width: '100%',
    height: '100%',
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'baseline',
    marginVertical: 30,
    padding: 20,
    backgroundColor: '#1E1E1E',
    borderRadius: 15,
  },
  scoreLabel: { fontSize: 24, color: '#fff', marginRight: 15 },
  scoreValue: { fontSize: 48, fontWeight: 'bold', color: '#00D1B2' },
  saveButton: {
    backgroundColor: '#00D1B2',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: { color: '#000', fontSize: 18, fontWeight: 'bold' },
});
