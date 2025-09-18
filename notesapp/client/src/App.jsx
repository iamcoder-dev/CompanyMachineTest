import { useState, useEffect } from "react";
import axios from "axios";

export default function App() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState({ title: "", content: "" });

  useEffect(() => {
    axios.get("http://localhost:5000/notes")
      .then(res => setNotes(res.data));
  }, []);

  const addNote = async (e) => {
    e.preventDefault();
    const res = await axios.post("http://localhost:5000/notes", form);
    setNotes([...notes, res.data]);
    setForm({ title: "", content: "" });
  };

  const deleteNote = async (id) => {
    await axios.delete(`http://localhost:5000/notes/${id}`);
    setNotes(notes.filter(n => n._id !== id));
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Notes App</h1>
      <form onSubmit={addNote}>
        <input placeholder="Title" value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <textarea placeholder="Content" value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })} required />
        <button type="submit">Add Note</button>
      </form>

      {notes.map(note => (
        <div key={note._id} style={{ border: "1px solid #ccc", margin: "5px", padding: "10px" }}>
          <h3>{note.title}</h3>
          <p>{note.content}</p>
          <button onClick={() => deleteNote(note._id)}>❌</button>
        </div>
      ))}
    </div>
  );
}
