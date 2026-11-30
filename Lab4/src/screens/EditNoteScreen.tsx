import React, { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
} from '@react-native-firebase/firestore';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'EditNote'>;

const COLORS = [
  '#c8f7c5',
  '#c5c8fa',
  '#f9bfd3',
  '#faedbf',
  '#a5f0f0',
  '#f6bdf9',
];

export default function EditNoteScreen({ navigation }: Props) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color] = useState(COLORS[Math.floor(Math.random() * COLORS.length)]);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert('Empty note', 'Please enter something first.');
      return;
    }
    setSaving(true);
    try {
      await addDoc(collection(getFirestore(), 'notes'), {
        title: title.trim() || 'Untitled',
        content: content.trim(),
        color,
        createdAt: serverTimestamp(),
      });
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Could not save', e.message);
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: color }]}>
      <TextInput
        style={styles.title}
        placeholder="Title"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={styles.body}
        placeholder="Enter your note..."
        multiline
        value={content}
        onChangeText={setContent}
      />
      <TouchableOpacity style={styles.button} onPress={save} disabled={saving}>
        <Text style={styles.buttonText}>
          {saving ? 'Saving...' : 'Save Note'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center', color: '#444' },
  body: {
    flex: 1,
    fontSize: 16,
    textAlignVertical: 'top',
    marginTop: 16,
    color: '#333',
  },
  button: {
    backgroundColor: '#ef4457',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
