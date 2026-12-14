// Chạy logic của Cloud Functions trên máy tính, dùng khi project chưa bật
// gói Blaze. Chạy: npm run local (trong thư mục functions).
import { cert, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { existsSync } from 'fs';
import { resolve } from 'path';
import { notifyNewNote, sendDueReminders } from './notify';

const CHECK_EVERY_MS = 20 * 1000;
const keyPath = resolve(__dirname, '../serviceAccountKey.json');

if (!existsSync(keyPath)) {
  console.error('Không tìm thấy file khoá:', keyPath);
  process.exit(1);
}
initializeApp({ credential: cert(keyPath) });

// Thay cho onNoteCreated. Snapshot đầu tiên là các note đã có nên bỏ qua.
let firstSnapshot = true;
getFirestore()
  .collection('notes')
  .onSnapshot(
    snapshot => {
      if (!firstSnapshot) {
        for (const change of snapshot.docChanges()) {
          if (change.type !== 'added') continue;
          notifyNewNote(change.doc.id, change.doc.data()).catch(console.error);
        }
      }
      firstSnapshot = false;
    },
    error => {
      console.error(error);
      process.exit(1);
    },
  );

// Thay cho checkReminders
let running = false;
async function tick() {
  if (running) return;
  running = true;
  try {
    await sendDueReminders();
  } catch (error) {
    console.error(error);
  } finally {
    running = false;
  }
}
tick();
setInterval(tick, CHECK_EVERY_MS);
console.log('Đang chờ note mới và nhắc nhở... (Ctrl+C để dừng)');
