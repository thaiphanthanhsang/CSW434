// Notification server using the Firebase Admin SDK (free, no Blaze plan needed).
// Listens to the "notes" collection and sends an FCM push to topic "notes"
// whenever a new note is added.
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });

const db = admin.firestore();
const startedAt = Date.now();
let initialSnapshot = true;

db.collection('notes').onSnapshot(
  snapshot => {
    // The first snapshot contains all existing notes; skip them.
    if (initialSnapshot) {
      initialSnapshot = false;
      console.log(`Watching notes (${snapshot.size} existing). Waiting for new ones...`);
      return;
    }
    snapshot.docChanges().forEach(async change => {
      if (change.type !== 'added') {
        return;
      }
      const note = change.doc.data();
      try {
        const id = await admin.messaging().send({
          topic: 'notes',
          notification: {
            title: 'New note added',
            body: note.title || 'A new note was added',
          },
          android: { priority: 'high' },
          data: { screen: 'Notes' },
        });
        console.log(`[${new Date().toLocaleTimeString()}] Sent "${note.title}" -> ${id}`);
      } catch (e) {
        console.error('Failed to send:', e.message);
      }
    });
  },
  err => console.error('Firestore listener error:', err.message),
);
