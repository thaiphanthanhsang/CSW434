import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  getFirestore,
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  deleteDoc,
} from '@react-native-firebase/firestore';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Note, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Notes'>;

export default function NotesScreen({ navigation }: Props) {
  const [notes, setNotes] = useState<Note[]>([]);

  // Real-time listener
  useEffect(() => {
    const q = query(
      collection(getFirestore(), 'notes'),
      orderBy('createdAt', 'desc'),
    );
    return onSnapshot(
      q,
      snap =>
        setNotes(
          snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Note, 'id'>) })),
        ),
      err => Alert.alert('Firestore error', err.message),
    );
  }, []);

  const confirmDelete = (note: Note) =>
    Alert.alert('Delete note', `Delete "${note.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteDoc(doc(getFirestore(), 'notes', note.id)),
      },
    ]);

  return (
    <View style={styles.container}>
      <FlatList
        data={notes}
        keyExtractor={n => n.id}
        numColumns={2}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        ListEmptyComponent={
          <Text style={styles.empty}>No notes yet. Tap + to add one.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { backgroundColor: item.color }]}
            onPress={() => confirmDelete(item)}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.content}>{item.content}</Text>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('EditNote')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  list: { padding: 12, paddingBottom: 100 },
  row: { gap: 12 },
  card: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    minHeight: 110,
  },
  title: {
    fontWeight: '700',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 6,
    color: '#333',
  },
  content: { fontSize: 12, textAlign: 'center', color: '#555' },
  empty: { textAlign: 'center', marginTop: 60, color: '#888' },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#ef4457',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  fabText: { color: '#fff', fontSize: 32, lineHeight: 36 },
});
