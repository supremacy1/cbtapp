import React from 'react';
import { View, Text, Button } from 'react-native';

export default function Result({ route,navigation }) {
  return (
    <View>
      <Text>Score: {route.params.score}/{route.params.total}</Text>
      <Button title="Back to Exams" onPress={()=>navigation.replace('Exams')} />
    </View>
  );
}
