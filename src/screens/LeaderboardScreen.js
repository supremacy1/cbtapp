import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import api from '../services/api';
import { colors } from '../theme';

export default function Leaderboard({ navigation }) {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/leaderboard/weekly')
      .then(response => {
        if (active) setLeaders(response.data);
      })
      .catch(requestError => {
        if (active) {
          setError(requestError.response?.data?.error || 'Could not load the leaderboard.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>STUDENT HONOUR ROLL</Text>
        <Text variant="headlineMedium" style={styles.heading}>Weekly leaderboard</Text>
        <Text style={styles.subtitle}>The top 10 students this week, ranked by accuracy.</Text>
      </View>
      {loading ? <ActivityIndicator size="large" style={styles.loading} /> : null}
      {!loading && error ? <Text style={styles.message}>{error}</Text> : null}
      {!loading && !error && leaders.length === 0 ? (
        <Text style={styles.message}>No scores yet this week. Be the first!</Text>
      ) : null}
      {leaders.map((leader, index) => (
        <Card
          key={`${leader.name}-${index}`}
          style={[styles.card, index === 0 && styles.firstPlace]}
        >
          <Card.Content style={styles.row}>
            <View style={[styles.rankBadge, index === 0 && styles.firstRank]}>
              <Text variant="titleMedium" style={[styles.rank, index === 0 && styles.firstRankText]}>
                {String(index + 1).padStart(2, '0')}
              </Text>
            </View>
            <View style={styles.nameAndStats}>
              <Text variant="titleMedium" style={styles.name}>{leader.name}</Text>
              <Text style={styles.stats}>
                {leader.total_score}/{leader.total_questions} · {leader.exams_taken} exams
              </Text>
            </View>
            <View style={styles.accuracyBadge}>
              <Text variant="titleSmall" style={styles.accuracy}>{leader.accuracy}%</Text>
            </View>
          </Card.Content>
        </Card>
      ))}
      <Button mode="contained" onPress={() => navigation.goBack()} style={styles.back}>
        Back
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 36 },
  hero: { padding: 20, borderRadius: 20, backgroundColor: colors.navy },
  eyebrow: { color: colors.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1.1 },
  heading: { marginTop: 8, color: '#fff', fontWeight: '800' },
  subtitle: { marginTop: 5, marginBottom: 2, color: '#DCE5EC', lineHeight: 19 },
  loading: { marginTop: 28 },
  message: { marginVertical: 24, color: colors.muted },
  card: { marginBottom: 10, borderRadius: 16, backgroundColor: colors.surface },
  firstPlace: { borderWidth: 1, borderColor: colors.gold },
  row: { flexDirection: 'row', alignItems: 'center' },
  rankBadge: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: colors.greenLight,
  },
  rank: { fontWeight: '800', color: colors.green },
  firstRank: { backgroundColor: colors.gold },
  firstRankText: { color: colors.navy },
  nameAndStats: { flex: 1 },
  name: { color: colors.navy, fontWeight: '700' },
  stats: { color: colors.muted, marginTop: 3, fontSize: 12 },
  accuracyBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, backgroundColor: colors.greenLight },
  accuracy: { color: colors.green, fontWeight: '800' },
  back: { marginTop: 14, borderRadius: 10 },
});
