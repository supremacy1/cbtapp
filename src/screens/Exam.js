import { View, Text, Button } from 'react-native';
import { useEffect, useState } from 'react';
import api from '../services/api';
import Slideshow from './Slideshow';
export default function Exam({ route }) {
  const [q, setQ] = useState([]);
  const [a, setA] = useState({});

  useEffect(() => {
    api.get(`/exams/${route.params.id}/start`).then(r => setQ(r.data));
  }, []);

  const submit = async () => {
    const r = await api.post(
      `/exams/${route.params.id}/submit`,
      { answers: a }
    );
    alert(`Score: ${r.data.score}/${r.data.total}`);
  };

  return (
    <View>
      <Slideshow />
      {q.map(i => (
        <Button
          key={i.option_id}
          title={i.option_text}
          onPress={() => setA({ ...a, [i.id]: i.option_id })}
        />
      ))}
      <Button title="Submit" onPress={submit} />
    </View>
  );
}
