import { setGlobalOptions } from 'firebase-functions/v2';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { initializeApp } from 'firebase-admin/app';
import { notifyNewNote, sendDueReminders } from './notify';

initializeApp();

// Đổi thành đúng region Firestore của bạn
setGlobalOptions({ region: 'asia-southeast1' });

export const onNoteCreated = onDocumentCreated(
  'notes/{noteId}',
  async event => {
    const note = event.data?.data();
    if (!note) return;
    await notifyNewNote(event.params.noteId, note);
  },
);

// Mỗi phút kiểm tra các nhắc nhở đã đến hạn
export const checkReminders = onSchedule('every 1 minutes', async () => {
  await sendDueReminders();
});
