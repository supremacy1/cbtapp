import { View, Text, Button } from 'react-native';
import axios from 'axios';
import { useEffect, useState } from 'react';

export default function Exam({ route }) {
  const [q, setQ] = useState([]);
  const [a, setA] = useState({});

  useEffect(() => {
    axios.get(`http://YOUR_IP:5000/api/exams/${route.params.id}/start`, {
      headers: { Authorization: global.token }
    }).then(r => setQ(r.data));
  }, []);

  const submit = async () => {
    const r = await axios.post(
      `http://YOUR_IP:5000/api/exams/${route.params.id}/submit`,
      { answers: a },
      { headers: { Authorization: global.token } }
    );
    alert(`Score: ${r.data.score}/${r.data.total}`);
  };

  return (
    <View>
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
