import React, { useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import api, { saveSession } from '../services/api';
import { colors } from '../theme';
import Slideshow from './Slideshow';

export default function Login({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      await saveSession(response.data.token, response.data.user);
      navigation.replace('Exams');
    } catch (error) {
      Alert.alert(
        'Could not log in',
        error.response?.data?.error || 'Check your connection and try again.',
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
          <Text style={styles.eyebrow}>STUDENT PORTAL</Text>
          <Text variant="headlineSmall" style={styles.title}>Welcome back</Text>
          <Text style={styles.description}>
            Sign in to choose your exam type and continue your preparation.
          </Text>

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
            label="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            autoComplete="current-password"
            style={styles.input}
          />

          <Button
            mode="contained"
            onPress={login}
            loading={loading}
            disabled={loading}
            contentStyle={styles.submitContent}
            style={styles.submitButton}
          >
            Sign in
          </Button>
          <View style={styles.registerRow}>
            <Text style={styles.registerPrompt}>New to JAMBSharp?</Text>
            <Button compact onPress={() => navigation.navigate('Register')}>
              Create account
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
  description: { marginTop: 6, marginBottom: 18, color: colors.muted, lineHeight: 20 },
  input: { marginTop: 10, backgroundColor: colors.surface },
  submitButton: { marginTop: 16, borderRadius: 10 },
  submitContent: { minHeight: 48 },
  registerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  registerPrompt: { color: colors.muted, fontSize: 13 },
  backButton: { alignSelf: 'center', marginTop: 8 },
});
