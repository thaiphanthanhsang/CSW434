const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getMessaging } = require('firebase-admin/messaging');

initializeApp();

// Fires whenever a note is added; pushes to every device subscribed to "notes".
exports.notifyNewNote = onDocumentCreated('notes/{noteId}', async event => {
  const note = event.data && event.data.data();
  if (!note) {
    return;
  }
  await getMessaging().send({
    topic: 'notes',
    notification: {
      title: 'New note added',
      body: note.title || 'A new note was added',
    },
    android: { priority: 'high' },
    data: { screen: 'Notes' },
  });
});
