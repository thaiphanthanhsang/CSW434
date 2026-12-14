// Logic gửi thông báo, dùng chung cho Cloud Functions (index.ts)
// và script chạy trên máy (local.ts).
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';

async function sendToUser(
  userId: string,
  title: string,
  body: string,
  data: Record<string, string>,
): Promise<boolean> {
  // Lấy token của chủ note trong users/{uid}
  const userDoc = await getFirestore().collection('users').doc(userId).get();
  const token = userDoc.data()?.fcmToken;
  if (!token) {
    console.log('User has no FCM token:', userId);
    return false;
  }
  await getMessaging().send({
    token,
    notification: { title, body },
    data,
    android: { priority: 'high' },
  });
  return true;
}

export async function notifyNewNote(
  noteId: string,
  note: FirebaseFirestore.DocumentData,
) {
  const sent = await sendToUser(note.userId, 'Note mới đã được thêm', note.title, {
    type: 'new-note',
    noteId,
  });
  if (sent) console.log('Notification sent for note', noteId);
}

export async function sendDueReminders() {
  // Chỉ lọc theo reminderSent ở query để không phải tạo composite index
  const pending = await getFirestore()
    .collection('notes')
    .where('reminderSent', '==', false)
    .get();
  const now = Timestamp.now().toMillis();

  for (const noteDoc of pending.docs) {
    const note = noteDoc.data();
    if (!note.reminderTime || note.reminderTime.toMillis() > now) continue;
    try {
      const sent = await sendToUser(
        note.userId,
        'Nhắc nhở: ' + note.title,
        note.description || 'Đã đến giờ nhắc.',
        { type: 'reminder', noteId: noteDoc.id },
      );
      if (sent) {
        await noteDoc.ref.update({ reminderSent: true });
        console.log('Reminder sent for note', noteDoc.id);
      }
    } catch (error) {
      console.error('Reminder failed for note', noteDoc.id, error);
    }
  }
}
