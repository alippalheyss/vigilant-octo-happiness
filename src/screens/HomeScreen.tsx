import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { useStore } from '../store/useStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

export default function HomeScreen({ navigation }: Props) {
  const history = useStore((state) => state.history);

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Gin Rummy Score Tracker</Text>
      </View>
      
      <TouchableOpacity 
        style={styles.scanButton} 
        onPress={() => navigation.navigate('Scanner')}
      >
        <Text style={styles.scanButtonText}>📸 Scan Hand</Text>
      </TouchableOpacity>

      <View style={styles.historyContainer}>
        <Text style={styles.historyTitle}>Previous Hands</Text>
        {history.length === 0 ? (
          <Text style={styles.emptyText}>No hands scanned yet.</Text>
        ) : (
          <FlatList
            data={history}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.historyCard}>
                <Text style={styles.historyDate}>{new Date(item.date).toLocaleString()}</Text>
                <Text style={styles.historyCards}>Cards: {item.cards.join(', ')}</Text>
                <Text style={styles.historyScore}>Score: {item.score}</Text>
              </View>
            )}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 20 },
  headerContainer: { alignItems: 'center', marginVertical: 30 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  scanButton: {
    backgroundColor: '#00D1B2',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 30,
    elevation: 4,
  },
  scanButtonText: { color: '#000', fontSize: 18, fontWeight: 'bold' },
  historyContainer: { flex: 1 },
  historyTitle: { fontSize: 20, fontWeight: '600', color: '#fff', marginBottom: 15 },
  emptyText: { color: '#888', fontStyle: 'italic', textAlign: 'center', marginTop: 20 },
  historyCard: {
    backgroundColor: '#1E1E1E',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#00D1B2',
  },
  historyDate: { color: '#888', fontSize: 12, marginBottom: 5 },
  historyCards: { color: '#ddd', fontSize: 16, marginBottom: 5 },
  historyScore: { color: '#00D1B2', fontSize: 18, fontWeight: 'bold' },
});
