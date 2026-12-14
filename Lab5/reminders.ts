import {
  deleteField,
  doc,
  getFirestore,
  Timestamp,
  updateDoc,
} from '@react-native-firebase/firestore';
import { Alert } from 'react-native';

export const SNOOZE_MINUTES = 5;

// Các field cần ghi vào note khi đặt hoặc xoá nhắc nhở.
// reminderSent = false nghĩa là server còn phải gửi thông báo.
export function reminderFields(time: Date | null) {
  return time
    ? { reminderTime: Timestamp.fromDate(time), reminderSent: false }
    : { reminderTime: null, reminderSent: deleteField() };
}

function updateReminder(noteId: string, time: Date | null) {
  updateDoc(doc(getFirestore(), 'notes', noteId), reminderFields(time)).catch(
    error => Alert.alert('Reminder', error.message),
  );
}

export function snoozeReminder(noteId: string) {
  updateReminder(noteId, new Date(Date.now() + SNOOZE_MINUTES * 60 * 1000));
}

export function dismissReminder(noteId: string) {
  updateReminder(noteId, null);
}

export function showReminderAlert(noteId: string, title: string, body: string) {
  Alert.alert(title, body, [
    {
      text: `Snooze ${SNOOZE_MINUTES} min`,
      onPress: () => snoozeReminder(noteId),
    },
    { text: 'Dismiss', onPress: () => dismissReminder(noteId) },
  ]);
}
