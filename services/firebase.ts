// FIX: Refactored to use Firebase v8 API to resolve module export errors.
import { auth, db } from '../firebaseConfig';
import firebase from 'firebase/app';
import 'firebase/firestore';
import {
  User,
  Event,
  Note
} from '../types';

// --- Authentication ---
export const onAuthStateChanged = auth.onAuthStateChanged;
export const signOut = auth.signOut;


export const signIn = async (email: string, pass: string) => {
  return await auth.signInWithEmailAndPassword(email, pass);
};

// --- User Data CRUD ---
const usersCollection = db.collection('users');
const getUserDocRef = (id: string) => usersCollection.doc(id);

export const getUserById = async (id: string): Promise<User | null> => {
  const docSnap = await getUserDocRef(id).get();
  if (docSnap.exists) {
    return { id: docSnap.id, ...docSnap.data() } as User;
  }
  return null;
};

export const getUsers = async (): Promise<User[]> => {
  const snapshot = await usersCollection.get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
};

export const createUser = async (userData: Omit<User, 'id' | 'avatarUrl'> & { email: string; password?: string }) => {
  if (!userData.password) throw new Error("La contraseña es requerida para crear un usuario.");
  
  // 1. Create user in Firebase Auth
  const { user: authUser } = await auth.createUserWithEmailAndPassword(userData.email, userData.password);

  if (!authUser) {
    throw new Error("Could not create auth user.");
  }

  // 2. Create user document in Firestore
  const newUser: Omit<User, 'id'> = {
    name: userData.name,
    role: userData.role,
  };
  await getUserDocRef(authUser.uid).set(newUser);

  return { id: authUser.uid, ...newUser } as User;
};

export const updateUser = async (id: string, updates: Partial<User>) => {
  await getUserDocRef(id).update(updates);
};

export const deleteUser = async (id: string) => {
  // Note: Deleting a user from Firestore does not delete them from Firebase Auth.
  // A cloud function is recommended for this in a real production environment.
  await getUserDocRef(id).delete();
};

export const seedInitialAdminUser = async () => {
  try {
    const q = usersCollection.limit(1);
    const snapshot = await q.get();
    if (snapshot.empty) {
      console.log('No users found. Seeding initial admin user...');
      await createUser({
        name: 'admin',
        email: 'admin@controlx.app',
        password: 'admin',
        role: 'admin',
      });
      console.log("Default admin user created. Username: 'admin', Password: 'admin'");
    }
  } catch (error) {
    console.error("Error seeding initial admin user:", error);
  }
};


// --- Event Data CRUD & Real-time ---
const eventsCollection = db.collection('events');
const getEventDocRef = (id: string) => eventsCollection.doc(id);

export const onEventsSnapshot = (callback: (events: Event[]) => void) => {
  const q = eventsCollection.orderBy('updatedAt', 'desc');
  return q.onSnapshot((snapshot) => {
    const events = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as Event));
    callback(events);
  });
};

export const createEvent = async (eventData: Omit<Event, 'id' | 'updatedAt'>) => {
  return await eventsCollection.add({
    ...eventData,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
  });
};

export const updateEvent = async (id: string, updates: Partial<Omit<Event, 'id' | 'updatedAt'>>) => {
  await getEventDocRef(id).update({
    ...updates,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
  });
};

export const deleteEvent = async (id: string) => {
  await getEventDocRef(id).delete();
};


// --- Notes Data ---
const notesCollection = db.collection('notes');
const getNoteDocRef = (date: string) => notesCollection.doc(date);

export const onAllNotesSnapshot = (callback: (notes: Record<string, Note>) => void) => {
  return notesCollection.onSnapshot((snapshot) => {
    const notes: Record<string, Note> = {};
    snapshot.forEach(doc => {
      notes[doc.id] = doc.data() as Note;
    });
    callback(notes);
  });
};

export const onNoteSnapshot = (date: string, callback: (note: Note | null) => void) => {
  return getNoteDocRef(date).onSnapshot((doc) => {
    callback(doc.exists ? doc.data() as Note : null);
  });
};

export const updateNote = async (date: string, content: string) => {
    const noteData: Note = {
        content,
        updatedAt: new Date().toISOString()
    };
    await getNoteDocRef(date).set(noteData, { merge: true });
};