import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { HabitsProvider } from './src/context/HabitsContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <HabitsProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </HabitsProvider>
    </SafeAreaProvider>
  );
}
