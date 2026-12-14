import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  Button,
  ProgressBar,
  RadioButton,
  Text,
  TextInput,
} from 'react-native-paper';
import api from '../services/api';
import { colors } from '../theme';

const applyOperation = (left, right, operation) => {
  if (operation === '+') return left + right;
  if (operation === '-') return left - right;
  if (operation === '*') return left * right;
  if (operation === '/') return right === 0 ? null : left / right;
  return right;
};

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = seconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`
    : `${minutes}:${String(remaining).padStart(2, '0')}`;
}

export default function Exam({ route, navigation }) {
  const { id, mode = 'exam', title: initialTitle } = route.params;
  const { width } = useWindowDimensions();
  const compact = width < 380;
  const [questions, setQuestions] = useState([]);
  const [title, setTitle] = useState(initialTitle || 'Exam');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerReady, setTimerReady] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [calculatorVisible, setCalculatorVisible] = useState(false);
  const [calculatorDisplay, setCalculatorDisplay] = useState('0');
  const [calculatorValue, setCalculatorValue] = useState(null);
  const [calculatorOperator, setCalculatorOperator] = useState(null);
  const [replaceCalculatorValue, setReplaceCalculatorValue] = useState(false);
  const submittedRef = useRef(false);
  const submitInProgressRef = useRef(false);

  const loadExam = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    submittedRef.current = false;
    submitInProgressRef.current = false;
    try {
      const response = await api.get(`/exams/${id}/start?mode=${mode}`);
      setQuestions(response.data.questions || []);
      setTitle(response.data.title || initialTitle || 'Exam');
      setIndex(0);
      setAnswers({});
      setTimeLeft((Number(response.data.duration) || 120) * 60);
      setTimerReady(true);
    } catch (error) {
      setLoadError(error.response?.data?.error || 'Could not load questions. Check your connection.');
      setTimerReady(false);
    } finally {
      setLoading(false);
    }
  }, [id, initialTitle, mode]);

  useEffect(() => {
    loadExam();
  }, [loadExam]);

  const submit = useCallback(async () => {
    if (submittedRef.current || submitInProgressRef.current || questions.length === 0) return;
    submitInProgressRef.current = true;
    setIsSubmitting(true);
    try {
      const response = await api.post(`/exams/${id}/submit`, {
        mode,
        questionIds: questions.map(question => question.id),
        answers,
      });
      submittedRef.current = true;
      navigation.replace('Result', { result: response.data, title });
    } catch (error) {
      Alert.alert(
        'Could not submit exam',
        error.response?.data?.error || 'Check your connection and try again.',
      );
    } finally {
      submitInProgressRef.current = false;
      setIsSubmitting(false);
    }
  }, [answers, id, mode, navigation, questions, title]);

  useEffect(() => {
    if (!timerReady || loading || questions.length === 0 || submittedRef.current) return undefined;
    const timer = setInterval(() => {
      setTimeLeft(current => Math.max(0, current - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, questions.length, timerReady]);

  useEffect(() => {
    if (timeLeft === 0 && timerReady && questions.length > 0) {
      submit();
    }
  }, [questions.length, submit, timeLeft, timerReady]);

  const confirmSubmit = () => {
    Alert.alert(
      'Submit exam?',
      'You will not be able to change your answers after submitting.',
      [
        { text: 'Review answers', style: 'cancel' },
        { text: 'Submit', onPress: submit },
      ],
    );
  };

  const enterDigit = digit => {
    setCalculatorDisplay(current => {
      if (replaceCalculatorValue || current === '0') return digit;
      return current + digit;
    });
    setReplaceCalculatorValue(false);
  };

  const enterDecimal = () => {
    if (replaceCalculatorValue) {
      setCalculatorDisplay('0.');
      setReplaceCalculatorValue(false);
    } else if (!calculatorDisplay.includes('.')) {
      setCalculatorDisplay(value => `${value}.`);
    }
  };

  const chooseOperator = operation => {
    const currentValue = Number(calculatorDisplay);
    const nextValue = calculatorOperator && !replaceCalculatorValue
      ? applyOperation(calculatorValue, currentValue, calculatorOperator)
      : currentValue;
    if (nextValue === null) {
      Alert.alert('Calculator', 'Cannot divide by zero.');
      return;
    }
    setCalculatorDisplay(String(nextValue));
    setCalculatorValue(nextValue);
    setCalculatorOperator(operation);
    setReplaceCalculatorValue(true);
  };

  const calculate = () => {
    if (!calculatorOperator || calculatorValue === null) return;
    const result = applyOperation(calculatorValue, Number(calculatorDisplay), calculatorOperator);
    if (result === null) {
      Alert.alert('Calculator', 'Cannot divide by zero.');
      return;
    }
    setCalculatorDisplay(String(Number(result.toFixed(8))));
    setCalculatorValue(null);
    setCalculatorOperator(null);
    setReplaceCalculatorValue(true);
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (loadError || questions.length === 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text variant="titleMedium" style={styles.loadError}>
          {loadError || 'No approved questions are available for this subject yet.'}
        </Text>
        {loadError ? <Button mode="contained" onPress={loadExam}>Try again</Button> : null}
        <Button onPress={() => navigation.goBack()}>Back to subjects</Button>
      </View>
    );
  }

  const question = questions[index];
  const progress = (index + 1) / questions.length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.screenContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text variant="titleMedium" numberOfLines={compact ? 2 : 1} style={styles.examTitle}>{title}</Text>
          <Text style={styles.modeLabel}>{mode === 'practice' ? 'Practice mode' : 'Exam mode'}</Text>
        </View>
        <Text
          variant="titleMedium"
          style={[
            timeLeft < 300 ? styles.lowTime : styles.timer,
            compact && styles.compactTimer,
          ]}
        >
          {formatTime(timeLeft)}
        </Text>
      </View>

      <ProgressBar progress={progress} color={colors.green} style={styles.progress} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.questionNav}
      >
        {questions.map((item, questionIndex) => {
          const answered = answers[item.id] !== undefined;
          return (
            <Button
              key={String(item.id)}
              compact
              mode={questionIndex === index ? 'contained' : answered ? 'outlined' : 'text'}
              onPress={() => setIndex(questionIndex)}
              style={styles.questionNavButton}
            >
              {questionIndex + 1}
            </Button>
          );
        })}
      </ScrollView>

      <View style={[styles.questionContent, styles.questionPadding]}>
        <View style={styles.questionHeader}>
          <View style={styles.questionNumberBadge}>
            <Text style={styles.questionNumber}>{index + 1}</Text>
          </View>
          <View style={styles.questionHeading}>
            <Text style={styles.questionEyebrow}>QUESTION</Text>
            <Text style={styles.questionPosition}>of {questions.length}</Text>
          </View>
          <Text style={styles.answeredCount}>{Object.keys(answers).length} answered</Text>
        </View>
        {question.topic ? <Text style={styles.topic}>{question.topic}</Text> : null}
        <Text variant="titleLarge" style={[styles.questionText, compact && styles.compactQuestionText]}>
          {question.question}
        </Text>
        <RadioButton.Group
          onValueChange={value => {
            setAnswers(current => ({ ...current, [question.id]: Number(value) }));
          }}
          value={answers[question.id] ? String(answers[question.id]) : ''}
        >
          {question.options.map(option => (
            <RadioButton.Item
              key={String(option.id)}
              label={option.text}
              value={String(option.id)}
              mode="android"
              style={styles.option}
              labelStyle={styles.optionLabel}
            />
          ))}
        </RadioButton.Group>
      </View>

      <View style={styles.footer}>
        <Button
          mode="outlined"
          compact
          disabled={index === 0}
          onPress={() => setIndex(current => Math.max(0, current - 1))}
        >
          Previous
        </Button>
        <Button mode="text" compact onPress={() => setCalculatorVisible(true)}>
          Calculator
        </Button>
        <Button
          mode="contained-tonal"
          compact
          disabled={index === questions.length - 1}
          onPress={() => setIndex(current => Math.min(questions.length - 1, current + 1))}
        >
          Next
        </Button>
      </View>
      <Button
        mode="contained"
        loading={isSubmitting}
        disabled={isSubmitting}
        onPress={confirmSubmit}
        style={styles.submitButton}
      >
        Submit exam
      </Button>
      <Button
        mode="text"
        onPress={() => navigation.goBack()}
        disabled={isSubmitting}
        style={styles.exitButton}
      >
        Exit exam
      </Button>

      <Modal
        visible={calculatorVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCalculatorVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.calculator}>
            <Text variant="titleMedium" style={styles.calculatorTitle}>Calculator</Text>
            <TextInput
              mode="outlined"
              editable={false}
              value={calculatorDisplay}
              style={styles.calculatorDisplay}
            />
            <View style={styles.calculatorGrid}>
              {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', 'C', '0', '.', '+'].map(key => (
                <Button
                  key={key}
                  mode={['/', '*', '-', '+'].includes(key) ? 'outlined' : 'contained-tonal'}
                  onPress={() => {
                    if (key === 'C') {
                      setCalculatorDisplay('0');
                      setCalculatorValue(null);
                      setCalculatorOperator(null);
                      setReplaceCalculatorValue(false);
                    } else if (['/', '*', '-', '+'].includes(key)) {
                      chooseOperator(key);
                    } else if (key === '.') {
                      enterDecimal();
                    } else {
                      enterDigit(key);
                    }
                  }}
                  style={styles.calculatorKey}
                >
                  {key}
                </Button>
              ))}
            </View>
            <View style={styles.calculatorActions}>
              <Button mode="outlined" onPress={() => setCalculatorVisible(false)}>Close</Button>
              <Button mode="contained" onPress={calculate}>=</Button>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.background },
  screenContent: { paddingBottom: 24 },
  centered: { justifyContent: 'center', alignItems: 'center' },
  loadError: { marginHorizontal: 20, marginBottom: 16, color: colors.text, textAlign: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: 16,
    backgroundColor: colors.navy,
  },
  headerText: { flex: 1, marginRight: 10 },
  examTitle: { color: '#fff', fontWeight: '700' },
  modeLabel: { color: '#C8D6E0', marginTop: 2 },
  timer: { color: '#fff', fontWeight: '800', fontVariant: ['tabular-nums'] },
  lowTime: { color: '#F6C66E', fontWeight: '800', fontVariant: ['tabular-nums'] },
  compactTimer: { fontSize: 14, marginLeft: 4 },
  progress: { height: 7, borderRadius: 4, marginTop: 14 },
  questionNav: { alignItems: 'center', paddingHorizontal: 2, paddingVertical: 8, gap: 6 },
  questionNavButton: { minWidth: 40, marginHorizontal: 0, borderRadius: 12 },
  questionContent: {
    backgroundColor: colors.surface,
    borderRadius: 17,
    marginTop: 4,
    borderWidth: 1,
    borderColor: colors.line,
  },
  questionPadding: { padding: 16 },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  questionNumberBadge: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.greenLight,
  },
  questionNumber: { color: colors.greenDark, fontSize: 20, fontWeight: '800' },
  questionHeading: { flexShrink: 1, marginLeft: 12 },
  questionEyebrow: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  questionPosition: { marginTop: 2, color: colors.navy, fontSize: 14, fontWeight: '700' },
  answeredCount: { marginLeft: 'auto', color: colors.muted, fontSize: 12 },
  topic: { color: colors.green, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase', fontSize: 11 },
  questionText: { marginBottom: 14, lineHeight: 28, color: colors.navy, fontWeight: '700' },
  compactQuestionText: { fontSize: 17, lineHeight: 24 },
  option: { minHeight: 48, paddingHorizontal: 0 },
  optionLabel: { flex: 1, flexWrap: 'wrap', lineHeight: 20 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 4,
  },
  submitButton: { marginTop: 6 },
  exitButton: { alignSelf: 'center', marginTop: 2 },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  calculator: { width: '100%', maxWidth: 360, padding: 18, backgroundColor: colors.surface, borderRadius: 18 },
  calculatorTitle: { fontWeight: '700', marginBottom: 8 },
  calculatorDisplay: { marginBottom: 12 },
  calculatorGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 },
  calculatorKey: { width: '23%', marginBottom: 4 },
  calculatorActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
});
