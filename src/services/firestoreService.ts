import { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, getDocs, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { OperationType, FirestoreErrorInfo, UserPreferences } from '../types';

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// User preferences CRUD
export async function saveUserPreferences(userId: string, preferences: Partial<UserPreferences>) {
  const path = `user_preferences/${userId}`;
  try {
    const docRef = doc(db, 'user_preferences', userId);
    await setDoc(docRef, {
      ...preferences,
      userId,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserPreferences(userId: string): Promise<UserPreferences | null> {
  const path = `user_preferences/${userId}`;
  try {
    const docRef = doc(db, 'user_preferences', userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserPreferences;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

// Sub-collections or individual document stores
// Since user preferences can hold sub-objects or we can create sub-collections.
// To keep things highly responsive and within Firebase limits, we can save user documents, keep notes, calendar events
// either in their own collections user-keyed or in user_preferences sub-collections.
// Storing them in separate collections named 'keep_notes', 'calendar_events', 'google_docs', 'google_sheets', 'google_slides', 'drive_items'
// with a where('userId', '==', uid) query is standard, elegant, and secure.
// Let's create these!

export async function saveDocumentData(collectionName: string, docId: string, data: any) {
  const path = `${collectionName}/${docId}`;
  try {
    const docRef = doc(db, collectionName, docId);
    await setDoc(docRef, {
      ...data,
      userId: auth.currentUser?.uid,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteDocumentData(collectionName: string, docId: string) {
  const path = `${collectionName}/${docId}`;
  try {
    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadCollectionData(collectionName: string, userId: string): Promise<any[]> {
  const path = collectionName;
  try {
    const q = query(collection(db, collectionName), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const results: any[] = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    return results;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}
