import { View, Button, ScrollView, StyleSheet } from 'react-native';
import { useEffect, useState } from 'react';
import api from '../services/api';
import { showRewarded } from '../services/rewarded';
import Slideshow from './Slideshow';


export default function Exams({ navigation }) {
  const [exams, setExams] = useState([]);

  useEffect(() => {
    api.get('/exams')
      .then(r => setExams(r.data))
      .catch(e => console.error(e));
  }, []);

  const openExam = async (id) => {
    try {
      const c = await api.get(`/unlock/can-unlock/${id}`);
      if (c.data.allowed) return navigation.navigate('Exam', { id });

      showRewarded(() => navigation.navigate('Exam', { id }));
    } catch (e) {
      // If check fails (e.g. Guest user or Network error), show ad then proceed
      showRewarded(() => navigation.navigate('Exam', { id }));
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Slideshow />
      <View style={styles.content}>
        {exams.map(e => (
          <View key={e.id} style={styles.examItem}>
            <Button
              title={e.title}
              onPress={() => openExam(e.id)}
            />
          </View>
        ))}
        <View style={styles.homeButton}>
          <Button title="Home" onPress={() => navigation.navigate('Landing')} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20 },
  examItem: { marginBottom: 10 },
  homeButton: { marginTop: 20, marginBottom: 40 },
});
