import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Landing from '../screens/LandingScreen';
import Register from '../screens/RegisterScreen';
import Login from '../screens/LoginScreen';
import Exams from '../screens/ExamListScreen';
import Exam from '../screens/ExamScreen';
import Result from '../screens/ResultScreen';
import Leaderboard from '../screens/LeaderboardScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Landing" component={Landing} />
      <Stack.Screen name="Register" component={Register} />
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="Exams" component={Exams} />
      <Stack.Screen name="Exam" component={Exam} />
      <Stack.Screen name="Result" component={Result} />
      <Stack.Screen name="Leaderboard" component={Leaderboard} />
    </Stack.Navigator>
  );
}
