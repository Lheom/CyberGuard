import { collection, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';

export async function createNotification(uid: string, notifPayload: any) {
  try {
    const notifRef = await addDoc(collection(db, `users/${uid}/notifications`), {
      ...notifPayload,
      isRead: false,
      createdAt: serverTimestamp()
    });
    // add an id field because the prompt says Fields: id, type...
    await updateDoc(doc(db, `users/${uid}/notifications`, notifRef.id), { id: notifRef.id });
  } catch (error) {
    console.error('Failed to create notification', error);
  }
}
