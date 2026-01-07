import React, { useEffect, useState } from 'react';
import { View, Button, Alert, Text } from 'react-native';
// import api from '../services/api';
import { showRewarded } from '../services/rewarded';

export default function Exams({ navigation }) {
  const [exams,setExams] = useState([]);

  useEffect(()=>{
    api.get('/exams').then(r=>setExams(r.data));
  },[]);

  const openExam = async(id)=>{
    const c = await api.get(`/unlock/can-unlock/${id}`);
    if(!c.data.allowed) return Alert.alert('Limit reached');

    showRewarded(async()=>{
      await api.post('/unlock/unlock',{ examId:id });
      navigation.navigate('Exam',{ id });
    });
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      {exams.length === 0 && <Text>Loading exams...</Text>}
      {exams.map(e=>(
        <Button key={e.id} title={e.title} onPress={()=>openExam(e.id)} />
      ))}
    </View>
  );
}
