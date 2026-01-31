import React, { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "firebase/firestore";
import { motion } from "framer-motion";
import { Send, Users, Star, LogOut } from "lucide-react";

// 🔥 Replace with your Firebase config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 🔹 Simple UI replacements
const Card = ({ children, className }) => <div className={`p-4 rounded-xl shadow ${className}`}>{children}</div>;
const CardContent = ({ children, className }) => <div className={className}>{children}</div>;
const Button = ({ children, className, ...props }) => <button className={`px-4 py-2 rounded-xl bg-black text-white ${className}`} {...props}>{children}</button>;
const Input = (props) => <input className="p-2 border rounded w-full" {...props} />;

export default function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [leadEmail, setLeadEmail] = useState("");

  // 🔐 Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // 💬 Real-time chat listener
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "messages"), orderBy("createdAt"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [user]);

  const signup = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setEmail(""); setPassword("");
    } catch (error) {
      alert(error.message);
    }
  };

  const login = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setEmail(""); setPassword("");
    } catch (error) {
      alert(error.message);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const sendMessage = async () => {
    if (!input) return;
    await addDoc(collection(db, "messages"), {
      text: input,
      uid: user.uid,
      email: user.email,
      createdAt: serverTimestamp()
    });
    setInput("");
  };

  const captureLead = async () => {
    if (!leadEmail) return;
    await addDoc(collection(db, "leads"), {
      email: leadEmail,
      createdAt: serverTimestamp()
    });
    setLeadEmail("");
    alert("Thank you! You are now on our priority list.");
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">

      {/* LOGO & HEADER */}
      <header className="flex justify-between items-center p-6 shadow bg-white">
        <div className="flex items-center gap-3">
          <div className="bg-black text-white font-bold text-xl px-4 py-2 rounded-2xl">PUB001</div>
          <span className="font-semibold text-lg">Publishing 001</span>
        </div>
        {user && (
          <Button onClick={logout} className="flex gap-2">
            <LogOut size={16}/> Logout
          </Button>
        )}
      </header>

      {/* HERO */}
      <section className="text-center py-20 px-6 bg-gradient-to-r from-black to-gray-800 text-white">
        <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-5xl font-bold mb-4">
          Build. Publish. Grow.
        </motion.h2>
        <p className="text-lg mb-6">Private & Group Mentorship for Authors Worldwide</p>
      </section>

      {/* AUTH */}
      {!user && (
        <section className="py-16 px-6">
          <Card className="max-w-md mx-auto rounded-2xl shadow-xl">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-2xl font-semibold text-center">Login / Sign Up</h3>
              <Input placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
              <Input type="password" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} />
              <div className="flex gap-2">
                <Button onClick={login}>Login</Button>
                <Button onClick={signup}>Sign Up</Button>
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {/* CHAT */}
      {user && (
        <section className="py-16 px-6 bg-white">
          <h3 className="text-3xl font-semibold mb-6 text-center">Global Private Chat</h3>
          <Card className="max-w-3xl mx-auto rounded-2xl shadow-lg">
            <CardContent className="p-6">
              <div className="h-72 overflow-y-auto border rounded-lg p-4 mb-4 bg-gray-50">
                {messages.map((msg) => (
                  <div key={msg.id} className="mb-2">
                    <span className="font-semibold">{msg.email}:</span> {msg.text}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input placeholder="Type message..." value={input} onChange={(e)=>setInput(e.target.value)} />
                <Button onClick={sendMessage}><Send size={16}/></Button>
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {/* GROUPS */}
      <section className="py-16 px-6 bg-gray-100">
        <h3 className="text-3xl font-semibold mb-6 text-center">Specialized Author Groups</h3>
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {["New Authors", "Brand Scaling", "Marketing Mastery"].map((group, i) => (
            <Card key={i} className="rounded-2xl shadow-md">
              <CardContent className="p-6 text-center">
                <Users className="mx-auto mb-4" />
                <h4 className="text-xl font-semibold mb-2">{group}</h4>
                <p className="text-sm">Focused mentorship discussions.</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 px-6 bg-white">
        <h3 className="text-3xl font-semibold mb-6 text-center">Success Stories</h3>
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {["Helped me publish 12 books.", "Clear strategy and real growth.", "Professional and trustworthy."].map((t, i) => (
            <Card key={i} className="rounded-2xl shadow-lg">
              <CardContent className="p-6 text-center">
                <Star className="mx-auto mb-4" />
                <p>{t}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* LEAD CAPTURE */}
      <section className="py-16 px-6 bg-black text-white text-center">
        <h3 className="text-3xl font-semibold mb-4">Join Our Priority List</h3>
        <div className="flex max-w-md mx-auto gap-2">
          <Input placeholder="Enter your email" value={leadEmail} onChange={(e)=>setLeadEmail(e.target.value)} />
          <Button onClick={captureLead}>Join</Button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 text-center bg-gray-900 text-white">
        <p>© {new Date().getFullYear()} PUB001 – Publishing 001</p>
        <p>Global Author Mentorship Platform</p>
      </footer>
    </div>
  );
}
