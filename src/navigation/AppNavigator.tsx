import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import HomeScreen from '../screens/HomeScreen';
import ScannerScreen from '../screens/ScannerScreen';
import ResultsScreen from '../screens/ResultsScreen';

export type RootStackParamList = {
  Home: undefined;
  Scanner: undefined;
  Results: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: '#1E1E1E' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Gin Rummy Scorer' }} />
        <Stack.Screen name="Scanner" component={ScannerScreen} options={{ title: 'Scan Hand' }} />
        <Stack.Screen name="Results" component={ResultsScreen} options={{ title: 'Hand Score' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
