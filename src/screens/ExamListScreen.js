import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Button, Card, RadioButton, Text } from 'react-native-paper';
import api, {
  clearSession,
  getSavedProfile,
  saveProfile,
} from '../services/api';
import { colors } from '../theme';

const EXAM_TYPES = ['JAMB', 'WAEC', 'Post-UTME'];

export default function Exams({ navigation }) {
  const [exams, setExams] = useState([]);
  const [profile, setProfile] = useState(null);
  const [selectedExamType, setSelectedExamType] = useState('JAMB');
  const [showExamTypePicker, setShowExamTypePicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingExamType, setSavingExamType] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey(value => value + 1), []);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      setLoading(true);
      setError('');
      try {
        const savedProfile = await getSavedProfile();
        if (!savedProfile) {
          if (active) {
            setProfile(null);
            setExams([]);
            setShowExamTypePicker(false);
          }
          return;
        }

        const currentProfile = (await api.get('/auth/me')).data;
        await saveProfile(currentProfile);
        if (!active) return;
        setProfile(currentProfile);

        if (!currentProfile.examType) {
          setSelectedExamType('JAMB');
          setExams([]);
          setShowExamTypePicker(true);
          return;
        }

        setSelectedExamType(currentProfile.examType);
        setShowExamTypePicker(false);
        const response = await api.get(
          `/exams?examType=${encodeURIComponent(currentProfile.examType)}`,
        );
        if (active) setExams(response.data);
      } catch (requestError) {
        if (active) {
          if (requestError.response?.status === 401) {
            await clearSession();
            setProfile(null);
            setExams([]);
          }
          setError(
            requestError.response?.data?.error ||
            (requestError.response?.status === 401
              ? 'Your session expired. Log in again to continue.'
              : 'Could not load subjects. Check your connection.'),
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    initialize();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const saveExamTypeChoice = async () => {
    if (!profile || savingExamType) return;
    setSavingExamType(true);
    setLoading(true);
    setError('');
    try {
      const response = await api.patch('/auth/me', { examType: selectedExamType });
      const updatedProfile = { ...profile, examType: response.data.examType };
      await saveProfile(updatedProfile);
      setProfile(updatedProfile);
      setShowExamTypePicker(false);

      const examsResponse = await api.get(
        `/exams?examType=${encodeURIComponent(response.data.examType)}`,
      );
      setExams(examsResponse.data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.error ||
        'Could not save your exam type. Check your connection and try again.',
      );
    } finally {
      setLoading(false);
      setSavingExamType(false);
    }
  };

  const openExam = (exam, mode) => {
    navigation.navigate('Exam', {
      id: exam.id,
      title: exam.title,
      mode,
    });
  };

  const logout = async () => {
    await clearSession();
    navigation.replace('Landing');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.brandRow}>
        <View style={styles.brandMark}><Text style={styles.brandMarkText}>J</Text></View>
        <View style={styles.brandTextGroup}>
          <Text style={styles.brandName}>JAMBSharp</Text>
          <Text style={styles.brandCaption}>STUDENT PORTAL</Text>
        </View>
        {profile ? (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.name?.charAt(0)?.toUpperCase() || 'S'}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.welcomePanel}>
        <Text style={styles.panelEyebrow}>{profile ? 'YOUR PREPARATION SPACE' : 'WELCOME'}</Text>
        <Text variant="headlineSmall" style={styles.welcomeTitle}>
          {profile ? `Hello, ${profile.name?.split(' ')[0] || 'student'}` : 'Choose your path to success'}
        </Text>
        <Text style={styles.welcomeDescription}>
          {profile
            ? 'Choose an exam type, pick a subject, and start practising.'
            : 'Log in to choose your exam type and subjects.'}
        </Text>
        {profile && !showExamTypePicker ? (
          <View style={styles.examTypeBadge}>
            <Text style={styles.examTypeBadgeText}>{profile.examType}</Text>
            <Button
              compact
              textColor="#fff"
              onPress={() => setShowExamTypePicker(true)}
            >
              Change
            </Button>
          </View>
        ) : null}
      </View>

      <View style={styles.actions}>
        <Button mode="outlined" onPress={() => navigation.navigate('Leaderboard')}>
          Weekly leaderboard
        </Button>
        {profile ? (
          <Button onPress={logout}>Log out</Button>
        ) : (
          <View style={styles.authActions}>
            <Button onPress={() => navigation.navigate('Login')}>Log in</Button>
            <Button onPress={() => navigation.navigate('Register')}>Register</Button>
          </View>
        )}
      </View>

      {!loading && profile && !showExamTypePicker ? (
        <View style={styles.currentExamType}>
          <Text style={styles.selectedLabel}>Exam type: {profile.examType}</Text>
          <Button compact onPress={() => setShowExamTypePicker(true)}>Change</Button>
        </View>
      ) : null}

      {showExamTypePicker && profile ? (
        <Card style={styles.selectorCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.selectorTitle}>
              Select your exam type
            </Text>
            <Text style={styles.selectorHint}>
              Choose this first. We’ll show subjects available for that exam.
            </Text>
            <RadioButton.Group
              onValueChange={setSelectedExamType}
              value={selectedExamType}
            >
              {EXAM_TYPES.map(type => (
                <RadioButton.Item key={type} label={type} value={type} />
              ))}
            </RadioButton.Group>
            <Button
              mode="contained"
              onPress={saveExamTypeChoice}
              loading={savingExamType}
              disabled={savingExamType}
              style={styles.continueButton}
            >
              Continue to subjects
            </Button>
            {profile.examType ? (
              <Button
                disabled={savingExamType}
                onPress={() => {
                  setSelectedExamType(profile.examType);
                  setShowExamTypePicker(false);
                }}
              >
                Cancel
              </Button>
            ) : null}
          </Card.Content>
        </Card>
      ) : null}

      {!loading && !profile ? (
        <Card style={styles.messageCard}>
          <Card.Content>
            <Text variant="titleMedium">Please log in first</Text>
            <Text style={styles.selectorHint}>
              After logging in, select your exam type and then choose a subject.
            </Text>
          </Card.Content>
        </Card>
      ) : null}

      {loading ? <ActivityIndicator size="large" style={styles.loading} /> : null}
      {!loading && error ? (
        <View style={styles.message}>
          <Text>{error}</Text>
          <Button onPress={reload}>Try again</Button>
        </View>
      ) : null}
      {!loading && profile && !showExamTypePicker && !error && exams.length === 0 ? (
        <Text style={styles.message}>No approved subjects are available for this exam type yet.</Text>
      ) : null}

      {!loading && profile && !showExamTypePicker && !error ? exams.map(exam => (
        <Card key={String(exam.id)} style={styles.card}>
          <Card.Content>
            <Text variant="titleLarge" numberOfLines={2} style={styles.examTitle}>{exam.title}</Text>
            <Text variant="bodyMedium" style={styles.details}>
              {exam.question_count} approved questions · {exam.duration || 120} min
            </Text>
            <View style={styles.examButtons}>
              <Button
                mode="contained"
                onPress={() => openExam(exam, 'practice')}
                style={styles.button}
              >
                Practice · 40 questions
              </Button>
              <Button
                mode="outlined"
                onPress={() => openExam(exam, 'exam')}
                style={styles.button}
              >
                Exam mode
              </Button>
            </View>
          </Card.Content>
        </Card>
      )) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 36 },
  brandRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  brandMark: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.green,
  },
  brandMarkText: { color: '#fff', fontSize: 24, fontWeight: '900' },
  brandTextGroup: { flex: 1, marginLeft: 10 },
  brandName: { color: colors.navy, fontSize: 17, fontWeight: '800' },
  brandCaption: { marginTop: 2, color: colors.muted, fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  avatar: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    backgroundColor: colors.greenLight,
  },
  avatarText: { color: colors.green, fontWeight: '800' },
  welcomePanel: { padding: 20, borderRadius: 20, backgroundColor: colors.navy },
  panelEyebrow: { color: colors.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1.1 },
  welcomeTitle: { marginTop: 8, color: '#fff', fontWeight: '800' },
  welcomeDescription: { marginTop: 5, color: '#DCE5EC', fontSize: 13, lineHeight: 19 },
  examTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 14,
    paddingLeft: 11,
    borderRadius: 20,
    backgroundColor: colors.navyLight,
  },
  examTypeBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 14,
  },
  authActions: { flexDirection: 'row', alignItems: 'center' },
  selectorCard: { marginBottom: 18, borderRadius: 18, backgroundColor: colors.surface },
  selectorTitle: { color: colors.navy, fontWeight: '800' },
  selectorHint: { marginTop: 6, color: colors.muted, lineHeight: 19 },
  continueButton: { marginTop: 12 },
  messageCard: { borderRadius: 18, backgroundColor: colors.surface },
  loading: { marginTop: 32 },
  message: { marginVertical: 24, color: colors.muted, textAlign: 'center' },
  card: { marginBottom: 13, borderRadius: 17, backgroundColor: colors.surface, elevation: 1 },
  examTitle: { color: colors.navy, fontWeight: '800', lineHeight: 28, flexShrink: 1 },
  details: { marginTop: 6, color: colors.muted },
  examButtons: { marginTop: 14, gap: 8 },
  button: { borderRadius: 10 },
});
