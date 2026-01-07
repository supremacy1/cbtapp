import { View, Button } from 'react-native';
import axios from 'axios';
import { useEffect, useState } from 'react';

export default function Exams({ navigation }) {
  const [exams, setExams] = useState([]);

  useEffect(() => {
    axios.get('http://YOUR_IP:5000/api/exams', {
      headers: { Authorization: global.token }
    }).then(r => setExams(r.data));
  }, []);

  return (
    <View>
      {exams.map(e => (
        <Button
          key={e.id}
          title={e.title}
          onPress={() => navigation.navigate('Exam', { id: e.id })}
        />
      ))}
    </View>
  );
}
