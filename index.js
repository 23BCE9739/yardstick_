import { useState } from "react";
import axios from "axios";

const API_BASE = "https://saas-notes-backend.vercel.app"; // <-- replace with your backend URL

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("password");
  const [token, setToken] = useState(null);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [error, setError] = useState("");
  const [tenant, setTenant] = useState(null);

  const login = async () => {
    try {
      const res = await axios.post(`${API_BASE}/login`, { email, password });
      setToken(res.data.token);
      const decoded = JSON.parse(atob(res.data.token.split(".")[1]));
      setTenant(decoded.tenant);
      fetchNotes(res.data.token);
    } catch {
      setError("Invalid login");
    }
  };

  const fetchNotes = async (tok) => {
    try {
      const res = await axios.get(`${API_BASE}/notes`, {
        headers: { Authorization: `Bearer ${tok}` },
      });
      setNotes(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Error fetching notes");
    }
  };

  const addNote = async () => {
    try {
      await axios.post(
        `${API_BASE}/notes`,
        { text: newNote },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewNote("");
      fetchNotes(token);
    } catch (err) {
      setError(err.response?.data?.error || "Error creating note");
    }
  };

  const deleteNote = async (id) => {
    await axios.delete(`${API_BASE}/notes/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchNotes(token);
  };

  const upgradePlan = async () => {
    await axios.post(
      `${API_BASE}/tenants/${tenant}/upgrade`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    fetchNotes(token);
  };

  if (!token) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Login</h2>
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <br />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <br />
        <button onClick={login}>Login</button>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Notes</h2>
      <input
        placeholder="Write a note..."
        value={newNote}
        onChange={(e) => setNewNote(e.target.value)}
      />
      <button onClick={addNote}>Add</button>
      <ul>
        {notes.map((n) => (
          <li key={n.id}>
            {n.text} <button onClick={() => deleteNote(n.id)}>Delete</button>
          </li>
        ))}
      </ul>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {error.includes("limit") && (
        <button onClick={upgradePlan}>Upgrade to Pro</button>
      )}
    </div>
  );
}
