import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import { colors } from '../theme';

export default function Result({ route, navigation }) {
  const { result, title } = route.params;
  const review = result.review || [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>PERFORMANCE SUMMARY</Text>
      <Text variant="headlineMedium" style={styles.heading}>Exam complete</Text>
      {title ? <Text variant="titleMedium" style={styles.title}>{title}</Text> : null}
      <Card style={styles.scoreCard}>
        <Card.Content>
          <Text variant="displaySmall" style={styles.score}>
            {result.score}/{result.total}
          </Text>
          <Text variant="titleMedium" style={styles.accuracy}>
            {result.percentage}% correct
          </Text>
        </Card.Content>
      </Card>

      <View style={styles.reviewHeader}>
        <View>
          <Text style={styles.reviewEyebrow}>LEARN FROM YOUR ATTEMPT</Text>
          <Text variant="titleLarge" style={styles.reviewHeading}>Answer review</Text>
        </View>
        <View style={styles.reviewCount}>
          <Text style={styles.reviewCountText}>{review.length}</Text>
        </View>
      </View>
      {review.map((item, index) => (
        <Card key={String(item.id)} style={styles.questionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.question}>
              {index + 1}. {item.question}
            </Text>
            {item.options.map(option => {
              const isCorrect = option.id === item.correctOptionId;
              const isSelected = option.id === item.selectedOptionId;
              return (
                <Text
                  key={String(option.id)}
                  style={[
                    styles.option,
                    isCorrect && styles.correct,
                    isSelected && !isCorrect && styles.incorrect,
                  ]}
                >
                  {isCorrect ? 'Correct: ' : isSelected ? 'Your answer: ' : ''}
                  {option.text}
                </Text>
              );
            })}
            {!item.selectedOptionId ? (
              <Text style={styles.unanswered}>You did not answer this question.</Text>
            ) : null}
            {item.explanation ? (
              <View style={styles.explanation}>
                <Text variant="labelLarge">Explanation</Text>
                <Text>{item.explanation}</Text>
              </View>
            ) : null}
          </Card.Content>
        </Card>
      ))}
      <Button
        mode="contained"
        onPress={() => navigation.replace('Exams')}
        style={styles.backButton}
      >
        Back to subjects
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 36 },
  eyebrow: { color: colors.green, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  heading: { marginTop: 4, color: colors.navy, fontWeight: '800' },
  title: { marginTop: 4, color: colors.muted },
  scoreCard: { marginTop: 18, borderRadius: 20, backgroundColor: colors.navy },
  score: { textAlign: 'center', color: '#fff', fontWeight: '800' },
  accuracy: { textAlign: 'center', marginTop: 4, color: colors.gold, fontWeight: '700' },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 26,
    marginBottom: 12,
  },
  reviewEyebrow: { color: colors.green, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  reviewHeading: { marginTop: 3, color: colors.navy, fontWeight: '800' },
  reviewCount: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: colors.greenLight,
  },
  reviewCountText: { color: colors.green, fontWeight: '800' },
  questionCard: { marginBottom: 12, borderRadius: 16, backgroundColor: colors.surface },
  question: { marginBottom: 10, color: colors.navy, fontWeight: '700' },
  option: { paddingVertical: 4, color: colors.muted },
  correct: { color: colors.green, fontWeight: '700' },
  incorrect: { color: colors.red, fontWeight: '700' },
  unanswered: { marginTop: 6, color: colors.red },
  explanation: {
    marginTop: 10,
    padding: 12,
    backgroundColor: colors.greenLight,
    borderRadius: 10,
    gap: 4,
  },
  backButton: { marginTop: 8 },
});
