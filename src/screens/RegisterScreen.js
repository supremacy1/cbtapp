import React, { useState } from 'react';
import { View, Alert, StyleSheet } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
// import api from '../services/api';
import Slideshow from './Slideshow';

export default function Register({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  

  const register = async () => {
    try {
      await api.post('/auth/register', { name, email, password });
      Alert.alert('Success', 'Registration complete');
      navigation.replace('Login'); // 🔥 redirect
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Registration failed');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <Slideshow />
      <View style={styles.container}>
      <Text variant="headlineSmall" style={styles.title}>Register</Text>
      <TextInput label="Full Name" value={name} onChangeText={setName} style={styles.input} />
      <TextInput label="Email" value={email} onChangeText={setEmail} style={styles.input} />
      <TextInput
        label="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={styles.input}
      />
      <Button mode="contained" onPress={register} style={styles.button}>
        Register
      </Button>
      <Button onPress={() => navigation.navigate('Login')}>
        Back to Login
      </Button>
      </View>
      <View style= {styles.home}>
       <Button onPress={() => navigation.navigate('Landing')}>
            <Text style={styles.homeText}>Home</Text>

      </Button>
    </View>
    </View>
    
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 10,
  },
  button: {
    marginTop: 10,
    marginBottom: 10,
  },
  home:{
    backgroundColor: '#051261ff',
    textAlign: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    marginBottom:20,
  },
  homeText:{
    alignItems: 'center',
    padding: 10,
    color: '#faf9f9ff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    borderRadius: 10,
  }
});