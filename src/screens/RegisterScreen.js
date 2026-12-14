import React, { useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import api from '../services/api';
import { colors } from '../theme';
import Slideshow from './Slideshow';

export default function Register({ navigation }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const register = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await api.post('/auth/register', {
        name,
        phone,
        email,
        password,
      });
      navigation.replace('Login');
    } catch (error) {
      const message = error.response?.data?.error
        || (error.request
          ? 'Cannot reach the server. Make sure it is running and your phone and computer are on the same network.'
          : error.message || 'An unexpected error occurred.');
      Alert.alert(
        'Could not create account',
        message,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Slideshow />
        <View style={styles.formCard}>
          <Text style={styles.eyebrow}>START YOUR PREPARATION</Text>
          <Text variant="headlineSmall" style={styles.title}>Create your account</Text>
          <Text style={styles.description}>
            Your exam type is selected after sign-in, before you choose a subject.
          </Text>

          <TextInput
            mode="outlined"
            label="Full name"
            value={name}
            onChangeText={setName}
            autoComplete="name"
            style={styles.input}
          />
          <TextInput
            mode="outlined"
            label="Phone number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            autoComplete="tel"
            style={styles.input}
          />
          <TextInput
            mode="outlined"
            label="Email address"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            style={styles.input}
          />
          <TextInput
            mode="outlined"
            label="Password (at least 8 characters)"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            autoComplete="new-password"
            style={styles.input}
          />

          <Button
            mode="contained"
            onPress={register}
            loading={loading}
            disabled={loading}
            contentStyle={styles.submitContent}
            style={styles.submitButton}
          >
            Create account
          </Button>
          <View style={styles.loginRow}>
            <Text style={styles.loginPrompt}>Already registered?</Text>
            <Button compact onPress={() => navigation.navigate('Login')}>
              Sign in
            </Button>
          </View>
        </View>
        <Button onPress={() => navigation.navigate('Landing')} style={styles.backButton}>
          Back to home
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 28 },
  formCard: {
    marginHorizontal: 20,
    marginTop: 18,
    padding: 20,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  eyebrow: { color: colors.green, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  title: { marginTop: 5, color: colors.navy, fontWeight: '800' },
  description: { marginTop: 6, marginBottom: 12, color: colors.muted, lineHeight: 20 },
  input: { marginTop: 10, backgroundColor: colors.surface },
  submitButton: { marginTop: 16, borderRadius: 10 },
  submitContent: { minHeight: 48 },
  loginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  loginPrompt: { color: colors.muted, fontSize: 13 },
  backButton: { alignSelf: 'center', marginTop: 8 },
});
