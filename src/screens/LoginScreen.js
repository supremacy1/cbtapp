import React,{useState} from 'react';
import { View, Alert, StyleSheet } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';

import Slideshow from './Slideshow';

export default function Login({ navigation }) {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');

  const login = async()=>{
    const r = await api.post('/auth/login',{ email,password });
    api.defaults.headers.common['Authorization']=r.data.token;
    navigation.replace('Exams');
  };

  return (
    <View style={ styles.mainpoint}>
      <Slideshow />
      <View style={ styles.login}>
      <Text variant="headlineSmall" style={styles.title}>Login</Text>

      <TextInput label="Email" value={email} onChangeText={setEmail} />
      <TextInput
        label="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={{ marginTop:10 }}
      />

      <Button mode="contained" style={{ marginTop:20 }} onPress={login}>
        Login
      </Button>
      <Button onPress={() => navigation.navigate('Register')}>
              Register
            </Button>
      </View>
      <View style={styles.home}>
             <Button onPress={() => navigation.navigate('Landing')}>
                  <Text style={styles.homeText}>Home</Text>
      
            </Button>
          </View>
    </View>
  );
}
const styles = StyleSheet.create({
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
  },
mainpoint:{
  flex: 1,
   backgroundColor: '#fcfbfbff' 
},
login:{
   flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff',
},
 title: {
    marginBottom: 20,
    textAlign: 'center',
  },

  });