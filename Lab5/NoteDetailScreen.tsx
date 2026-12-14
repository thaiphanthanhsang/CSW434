import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import {
  doc,
  getFirestore,
  onSnapshot,
  updateDoc,
} from '@react-native-firebase/firestore';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import { reminderFields } from './reminders';

export default function NoteDetailScreen({ route, navigation }: any) {
  const { noteId } = route.params;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [savedTime, setSavedTime] = useState<Date | null>(null);
  // undefined = người dùng chưa đổi giờ nhắc trên màn hình này
  const [draftTime, setDraftTime] = useState<Date | null | undefined>();
  const [loaded, setLoaded] = useState(false);

  const reminder = draftTime === undefined ? savedTime : draftTime;

  useEffect(() => {
    let first = true;
    const unsubscribe = onSnapshot(
      doc(getFirestore(), 'notes', noteId),
      snapshot => {
        const note = snapshot.data();
        if (!note) {
          navigation.goBack();
          return;
        }
        // Chỉ điền form lần đầu để không ghi đè chữ đang gõ
        if (first) {
          first = false;
          setTitle(note.title);
          setDescription(note.description ?? '');
          setLoaded(true);
        }
        setSavedTime(note.reminderTime?.toDate() ?? null);
      },
    );
    return unsubscribe;
  }, [noteId, navigation]);

  function pickReminder() {
    const initial = reminder ?? new Date(Date.now() + 5 * 60 * 1000);
    // Android chọn ngày trước, sau đó chọn giờ
    DateTimePickerAndroid.open({
      value: initial,
      mode: 'date',
      minimumDate: new Date(),
      onValueChange: (_event, date) => {
        DateTimePickerAndroid.open({
          value: date,
          mode: 'time',
          is24Hour: true,
          onValueChange: (_timeEvent, time) => {
            const picked = new Date(time);
            picked.setSeconds(0, 0);
            setDraftTime(picked);
          },
        });
      },
    });
  }

  function save() {
    if (!title) {
      Alert.alert('Note', 'Tiêu đề không được để trống.');
      return;
    }
    if (draftTime && draftTime.getTime() <= Date.now()) {
      Alert.alert('Reminder', 'Hãy chọn thời gian trong tương lai.');
      return;
    }
    updateDoc(doc(getFirestore(), 'notes', noteId), {
      title,
      description,
      ...(draftTime === undefined ? {} : reminderFields(draftTime)),
    }).catch(error => Alert.alert('Note', error.message));
    navigation.goBack();
  }

  if (!loaded) return null;
  return (
    <ScrollView
      style={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <TextInput
        style={styles.input}
        placeholder="Title"
        placeholderTextColor="#777"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={styles.input}
        placeholder="Description"
        placeholderTextColor="#777"
        value={description}
        onChangeText={setDescription}
      />

      <Text style={styles.label}>
        Reminder: {reminder ? reminder.toLocaleString() : 'chưa đặt'}
      </Text>
      <Pressable style={styles.btn} onPress={pickReminder}>
        <Text style={styles.btnText}>
          {reminder ? 'Change reminder' : 'Set reminder'}
        </Text>
      </Pressable>
      {reminder && (
        <Pressable style={styles.remove} onPress={() => setDraftTime(null)}>
          <Text style={styles.btnText}>Remove reminder</Text>
        </Pressable>
      )}

      <Pressable style={styles.save} onPress={save}>
        <Text style={styles.btnText}>Save</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    backgroundColor: '#fff',
  },
  input: {
    height: 56,
    marginTop: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#f1f1f1',
    color: '#222',
  },
  label: {
    marginVertical: 16,
    fontSize: 16,
    color: '#333',
  },
  btn: {
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#ee9cec',
    alignItems: 'center',
  },
  remove: {
    marginTop: 10,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#ff5858',
    alignItems: 'center',
  },
  save: {
    marginTop: 40,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#8e44ad',
    alignItems: 'center',
  },
  btnText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
});
