import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import Tesseract from 'tesseract.js';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useStore, Card, Rank } from '../store/useStore';
import { extractRanksFromText } from '../utils/cardParser';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Scanner'>;
};

export default function ScannerScreen({ navigation }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const setCurrentScan = useStore((state) => state.setCurrentScan);
  
  const [detectedCards, setDetectedCards] = useState<Card[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Initializing Camera...');
  const cameraRef = useRef<any>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (permission?.granted) {
      setStatusMessage('Scanning for cards...');
    } else if (!permission?.granted && permission?.canAskAgain) {
      requestPermission();
    }
  }, [permission]);

  const processFrame = async () => {
    if (!cameraRef.current || isProcessing) return;
    setIsProcessing(true);

    try {
      // On web, takePictureAsync returns a data URI or blob URI in photo.uri
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.5 });
      if (photo?.uri) {
        setStatusMessage('Processing image...');
        const result = await Tesseract.recognize(
          photo.uri,
          'eng',
          { 
            logger: m => {
              // Update status with loading progress for the user
              if (m.status === 'recognizing text') {
                setStatusMessage(`Recognizing: ${Math.round(m.progress * 100)}%`);
              } else {
                setStatusMessage(`Loading OCR: ${m.status}`);
              }
            } 
          }
        );
        const text = result.data.text;
        const cards = extractRanksFromText([text]);
        if (cards.length > 0) {
          setDetectedCards((prev) => {
            // Merge to avoid duplicate ranks (very simplified de-duplication)
            const existingRanks = new Set(prev.map(c => c.rank));
            const newCards = cards.filter(c => !existingRanks.has(c.rank));
            return [...prev, ...newCards];
          });
        }
        setStatusMessage('Scanning for cards...');
      }
    } catch (e: any) {
      console.log('Error processing frame:', e);
      setStatusMessage(`Error: ${e.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    // Start an interval to capture frames every 1.5 seconds if permission is granted
    if (permission?.granted) {
      intervalRef.current = setInterval(processFrame, 1500);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [permission?.granted, isProcessing]);

  const handleCalculate = () => {
    if (detectedCards.length > 0) {
      setCurrentScan(detectedCards);
      navigation.navigate('Results');
    }
  };

  const handleClear = () => {
    setDetectedCards([]);
  };

  if (!permission) return <View style={styles.container}><ActivityIndicator size="large" color="#00D1B2" style={{marginTop: 50}} /></View>;
  if (!permission.granted) return <Text style={styles.text}>Please grant camera permission in your browser/device settings.</Text>;

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        ref={cameraRef}
      />

      <View style={styles.overlay}>
        <Text style={styles.statusText}>{statusMessage}</Text>
        <Text style={styles.detectedText}>
          Detected: {detectedCards.map(c => c.rank).join(', ') || 'None'}
        </Text>
        
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={[styles.calcButton, styles.clearButton]} 
            onPress={handleClear}
          >
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.calcButton, detectedCards.length === 0 && styles.disabledButton]} 
            onPress={handleCalculate}
            disabled={detectedCards.length === 0}
          >
            <Text style={styles.calcButtonText}>Lock In & Score</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  text: { color: '#fff', textAlign: 'center', marginTop: 50, padding: 20 },
  overlay: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
  },
  statusText: {
    color: '#888',
    fontSize: 14,
    marginBottom: 5,
    fontStyle: 'italic'
  },
  detectedText: {
    color: '#00D1B2',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between'
  },
  calcButton: {
    backgroundColor: '#00D1B2',
    padding: 15,
    borderRadius: 10,
    flex: 2,
    alignItems: 'center',
    marginLeft: 10,
  },
  clearButton: {
    backgroundColor: '#333',
    flex: 1,
    marginLeft: 0,
    marginRight: 10,
  },
  disabledButton: { backgroundColor: '#555' },
  calcButtonText: { color: '#000', fontSize: 18, fontWeight: 'bold' },
  clearButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});
