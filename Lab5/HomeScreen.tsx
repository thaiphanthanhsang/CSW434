import { getAuth, signOut } from '@react-native-firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from '@react-native-firebase/firestore';
import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PermissionsAndroid, Platform } from 'react-native';
import {
  getInitialNotification,
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  RemoteMessage,
} from '@react-native-firebase/messaging';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  dismissReminder,
  showReminderAlert,
  SNOOZE_MINUTES,
  snoozeReminder,
} from './reminders';

async function requestAndroidNotificationPermission() {
  if (Platform.OS === 'android') {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    console.log('POST_NOTIFICATIONS permission:', result);
  }
}

function storeToken(uid: string, token: string) {
  return setDoc(
    doc(db, 'users', uid),
    { fcmToken: token },
    { merge: true },
  );
}

async function saveToken(uid: string) {
  const token = await getToken(getMessaging());
  console.log('FCM token:', token);
  await storeToken(uid, token);
}

// Thông báo nhắc nhở thì cho Snooze/Dismiss, còn lại chỉ hiện nội dung
function handleMessage(message: RemoteMessage) {
  const title = message.notification?.title ?? 'Notification';
  const body = message.notification?.body ?? '';
  const data = message.data;
  if (data?.type === 'reminder') {
    showReminderAlert(String(data.noteId), title, body);
  } else {
    Alert.alert(title, body);
  }
}

const db = getFirestore();
export default function HomeScreen({ navigation }: any) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState<any[]>([]);
  const user = getAuth().currentUser!;

  async function logout() {
    try {
      // Xoá token để máy này không nhận nhắc nhở của tài khoản vừa thoát
      await setDoc(
        doc(db, 'users', user.uid),
        { fcmToken: deleteField() },
        { merge: true },
      );
      if (user.providerData.some(p => p.providerId === 'google.com')) {
        await GoogleSignin.signOut();
      }
    } catch (error) {
      console.log('Logout cleanup failed:', error);
    }
    await signOut(getAuth()).then(() => console.log('User signed out!'));
  }

  useEffect(() => {
    const unsubscribe = onSnapshot(
      query(collection(db, 'notes'), where('userId', '==', user.uid)),
      querySnapshot => {
        setNotes(querySnapshot.docs);
      },
    );
    return () => unsubscribe(); // ngừng theo dõi khi rời màn Home
  }, []);

  function addNote() {
    if (!title) return;
    addDoc(collection(db, 'notes'), {
      userId: user.uid,
      title: title,
      description: description,
      createdAt: serverTimestamp(),
    }).then(() => {
      console.log('Note added!');
      setTitle('');
      setDescription('');
    });
  }

  function deleteNote(id: string) {
    deleteDoc(doc(db, 'notes', id)).then(() => {
      console.log('Note deleted!');
    });
  }

  useEffect(() => {
    requestAndroidNotificationPermission(); // bước 3
    saveToken(user.uid); // bước 4

    const messaging = getMessaging();
    // App đang mở
    const unsubscribeMessage = onMessage(messaging, async message =>
      handleMessage(message),
    );
    // Bấm vào thông báo khi app chạy nền
    const unsubscribeOpened = onNotificationOpenedApp(messaging, handleMessage);
    // Bấm vào thông báo khi app đã tắt
    getInitialNotification(messaging).then(message => {
      if (message) handleMessage(message);
    });
    const unsubscribeToken = onTokenRefresh(messaging, token =>
      storeToken(user.uid, token),
    );
    return () => {
      unsubscribeMessage();
      unsubscribeOpened();
      unsubscribeToken();
    };
  }, []);

  const reminders = notes
    .filter(item => item.data().reminderTime)
    .sort(
      (a, b) =>
        a.data().reminderTime.toMillis() - b.data().reminderTime.toMillis(),
    );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
        <View>
          <Text style={styles.title}>Home</Text>
          <Text style={styles.info}>Email: {user.email}</Text>
          <Text style={styles.info}>
            Name: {user.displayName ?? '(không có)'}
          </Text>
          <Text style={styles.info}>UID: {user.uid}</Text>
          <Text style={styles.info}>
            Provider: {user.providerData.map(p => p.providerId).join(', ')}
          </Text>
          <Pressable style={styles.btn} onPress={logout}>
            <Text style={styles.btnText}>Logout</Text>
          </Pressable>
          <TextInput
            style={styles.input}
            placeholder="New note"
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
          <Pressable style={styles.btn} onPress={addNote}>
            <Text style={styles.btnText}>Add note</Text>
          </Pressable>

          {reminders.length > 0 && (
            <Text style={styles.section}>Reminders</Text>
          )}
          {reminders.map(item => {
            const note = item.data();
            return (
              <View key={item.id} style={styles.reminder}>
                <Pressable
                  onPress={() =>
                    navigation.navigate('NoteDetail', { noteId: item.id })
                  }
                >
                  <Text style={styles.reminderTitle}>{note.title}</Text>
                  <Text>
                    {note.reminderSent ? 'Đã nhắc: ' : 'Sắp tới: '}
                    {note.reminderTime.toDate().toLocaleString()}
                  </Text>
                </Pressable>
                <View style={styles.actions}>
                  <Pressable
                    style={[styles.btn, styles.action]}
                    onPress={() => snoozeReminder(item.id)}
                  >
                    <Text style={styles.btnText}>
                      Snooze {SNOOZE_MINUTES}m
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[styles.delete, styles.action]}
                    onPress={() => dismissReminder(item.id)}
                  >
                    <Text style={styles.btnText}>Dismiss</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
        }
        numColumns={2}
        columnWrapperStyle={{ gap: 8 }}
        contentContainerStyle={{ gap: 8 }}
        data={notes}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <Pressable
            style={styles.note}
            onPress={() =>
              navigation.navigate('NoteDetail', { noteId: item.id })
            }
          >
            <Text style={styles.title}>{item.data().title}</Text>
            <Text style={styles.subtitle}>{item.data().description}</Text>
            <Pressable
              style={styles.delete}
              onPress={() => deleteNote(item.id)}
            >
              <Text style={styles.btnText}>Delete</Text>
            </Pressable>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    backgroundColor: '#fff',
  },
  section: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: '700',
  },
  reminder: {
    marginTop: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#fdf0fd',
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  action: {
    flex: 1,
  },
  info: {
    marginBottom: 10,
    fontSize: 16,
    textAlign: 'left',
  },
  note: {
    backgroundColor: '#f1f1f1',
    marginVertical: 10,
    borderRadius: 10,
    flex: 1,
    padding: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  title: {
    marginBottom: 20,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    marginBottom: 40,
    fontSize: 16,
    textAlign: 'center',
  },
  input: {
    height: 56,
    marginVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#f1f1f1',
    color: '#222',
  },
  btn: {
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#ee9cec',
    alignItems: 'center',
  },
  btnText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  delete: {
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#ff5858',
    alignItems: 'center',
  },
});
