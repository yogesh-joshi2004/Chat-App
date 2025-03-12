import { useState, useRef } from 'react'; 
import './App.css';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import 'firebase/compat/auth';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useCollectionData } from 'react-firebase-hooks/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyApH9ZuSppMXEl80MlYpgN-1MoKvTfShII",
  authDomain: "chat-19d57.firebaseapp.com",
  projectId: "chat-19d57",
  storageBucket: "chat-19d57.appspot.com",
  messagingSenderId: "276034138056",
  appId: "1:276034138056:web:497f5b56359eb2b76f5afd",
  measurementId: "G-YPV9E4WYMC"
};

// Initialize Firebase (prevent re-initialization)
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const firestore = firebase.firestore();

function App() {
  const [user] = useAuthState(auth);

  return (
    <div className="App">
      <header>
        <h1>⚛️🔥💬</h1>
        <SignOut />
      </header>
      <section>
        {user ? <ChatRoom /> : <SignIn />}
      </section>
    </div>
  );
}

function SignIn() {
  const signInWithGoogle = async () => {
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      const result = await auth.signInWithPopup(provider);

      // Add user profile to Firestore if it doesn't exist
      const userRef = firestore.collection('users').doc(result.user.uid);
      const userDoc = await userRef.get();
      if (!userDoc.exists) {
        await userRef.set({
          uid: result.user.uid,
          displayName: result.user.displayName,
          photoURL: result.user.photoURL
        });
      }
    } catch (error) {
      console.error('Sign-in error:', error.message);
    }
  };

  return <button className="sign-in" onClick={signInWithGoogle}>Sign in with Google</button>;
}

function SignOut() {
  return auth.currentUser && (
    <button onClick={() => auth.signOut()}>Sign Out</button>
  );
}

function ChatRoom() {
  const dummy = useRef();
  const messagesRef = firestore.collection('messages');
  const query = messagesRef.orderBy('createdAt', 'asc').limit(25);
  const [messages] = useCollectionData(query, { idField: 'id' });
  const [formValue, setFormValue] = useState('');

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!formValue.trim()) return; // Prevent empty messages

    const { uid, photoURL, displayName } = auth.currentUser;
    try {
      await messagesRef.add({
        text: formValue,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        uid,
        photoURL,
        displayName
      });
      setFormValue('');
      if (dummy.current) {
        dummy.current.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (error) {
      console.error('Error sending message:', error.message);
    }
  };

  return (
    <>
      <main>
        {messages && messages.map(msg => <ChatMessage key={msg.id} message={msg} />)}
        <div ref={dummy}></div>
      </main>
      <form onSubmit={sendMessage}>
        <input value={formValue} onChange={(e) => setFormValue(e.target.value)} placeholder="Say something nice" />
        <button type="submit">🕊️</button>
      </form>
    </>
  );
}

function ChatMessage({ message }) {
  const { text, uid, photoURL, displayName } = message;
  const messageClass = uid === auth.currentUser?.uid ? 'sent' : 'received';

  return (
    <div className={`message ${messageClass}`}>
      <img src={'https://images.pexels.com/photos/11798029/pexels-photo-11798029.jpeg'} alt="Avatar" />
      <p><strong>{displayName}</strong>: {text}</p>
    </div>
  );
}

export default App;