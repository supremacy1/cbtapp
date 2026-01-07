import React,{useEffect,useState,useCallback} from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, ProgressBar } from 'react-native-paper';
// import api from '../services/api';

export default function Exam({ route,navigation }) {
  const [questions,setQuestions]=useState([]);
  const [index,setIndex]=useState(0);
  const [answers,setAnswers]=useState({});
  const [time,setTime]=useState(300); // 5 mins

  // useEffect(()=>{
  //   api.get(`/exams/${route.params.id}/start`)
  //     .then(r=>setQuestions(r.data));
  // },[route.params.id]);

  const submit = useCallback(async()=>{
    const r = await api.post(
      `/exams/${route.params.id}/submit`,
      { answers }
    );
    navigation.replace('Result',r.data);
  },[answers, navigation, route.params.id]);

  useEffect(()=>{
    if(time<=0) submit();
    const t=setInterval(()=>setTime(s=>s-1),1000);
    return()=>clearInterval(t);
  },[time, submit]);

  if(!questions.length) return null;

  const q = questions[index];

  return (
    <View style={styles.container}>
      <Text>Time Left: {time}s</Text>
      <ProgressBar progress={index/questions.length} />

      <Text variant="titleMedium" style={styles.questionText}>
        {q.question}
      </Text>

      {questions
        .filter(x=>x.id===q.id)
        .map(o=>(
          <Button
            key={o.option_id}
            mode="outlined"
            style={styles.optionButton}
            onPress={()=>{
              setAnswers({...answers,[q.id]:o.option_id});
              setIndex(index+1);
            }}
          >
            {o.option_text}
          </Button>
      ))}

      {index===questions.length-1 &&
        <Button mode="contained" onPress={submit}>Submit</Button>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  questionText: { marginVertical: 15 },
  optionButton: { marginVertical: 5 },
});
