// import { View, Button, TextInput } from 'react-native';
// import axios from 'axios';
// import { useState } from 'react';

// export default function Login({ navigation }) {
//   const [email, setEmail] = useState('');
//   const [password, setPass] = useState('');

//   const login = async () => {
//     const r = await axios.post('http://YOUR_IP:5000/api/auth/login', {
//       email, password
//     });
//     global.token = r.data.token;
//     navigation.navigate('Exams');
//   };

//   return (
//     <View>
//       <TextInput placeholder="Email" onChangeText={setEmail} />
//       <TextInput placeholder="Password" secureTextEntry onChangeText={setPass} />
//       <Button title="Login" onPress={login} />
//     </View>
//   );
// }
