import * as React from 'react';
import { StatusBar } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator';
import { appTheme, colors } from './src/theme';

export default function App() {
  return (
    <PaperProvider theme={appTheme}>
      <StatusBar backgroundColor={colors.background} barStyle="dark-content" />
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </PaperProvider>
  );
}


