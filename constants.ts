import type { GeneratedFile } from './types';

// FIX: Re-structured the prompt into an array of strings to avoid potential parsing issues with large template literals in some development environments.
export const GEMINI_PROMPT = (description: string) => [
'You are an expert Firebase and React developer. Your task is to generate a complete set of files for a web application based on a user\'s description.',
`The user wants to build: "${description}".`,
'',
'**Core Requirements:**',
'-   **Technology Stack:**',
'    -   **Backend:** Firebase Functions with Node.js and Express.',
'    -   **Frontend:** React with TypeScript, using only functional components and hooks. No class components.',
'    -   **Styling:** Tailwind CSS for a modern, dark-themed, and fully responsive UI.',
'    -   **Database:** Firestore.',
'    -   **File Storage:** Firebase Storage for image uploads.',
'-   **Functionality:**',
'    -   For each data collection described, create a complete set of CRUD (Create, Read, Update, Delete) operations.',
'    -   Each item in the collection must support an associated image upload.',
'    -   The image should be uploaded to Firebase Storage.',
'    -   The public download URL of the uploaded image must be stored as a string field (e.g., `imageUrl`) in the corresponding Firestore document.',
'-   **Frontend Upload Logic:** The client-side React application should handle the image upload directly to Firebase Storage using the Firebase JS SDK. After a successful upload, the client gets the download URL and sends it along with other form data to the backend function for creation or update.',
'-   **Code Quality:** Generate clean, well-commented, and production-ready code. Ensure proper error handling and loading states in the frontend.',
'-   **Accessibility:** The generated React components must be accessible. Use semantic HTML and ARIA attributes where appropriate.',
'',
'**Generated Files Structure:**',
'Generate the following files, ensuring the file paths are exactly as specified:',
'1.  **`functions/index.js`:** The main Firebase Functions file. It should use Express to set up all API routes for the CRUD operations. The CRUD API endpoints should be updated to accept and store the `imageUrl` string provided by the client.',
'2.  **`functions/package.json`:** The `package.json` for the functions, including dependencies: `firebase-functions`, `firebase-admin`, `express`, and `cors`.',
'3.  **`src/firebaseConfig.js`:** A JavaScript file (not TypeScript) to initialize the Firebase client-side SDK. It should contain placeholder configuration values that the user needs to replace.',
'4.  **`src/services/api.ts`:**',
'    -   A TypeScript file for the frontend to communicate with the backend. It should contain functions for each CRUD operation using the `fetch` API. The create and update functions should accept the `imageUrl`.',
'    -   It should also contain a new function, `uploadImage(file: File): Promise<string>`, that uploads a file to Firebase Storage and returns the download URL.',
'    -   Define TypeScript interfaces for all data models, including the `imageUrl` field.',
'5.  **`src/App.tsx`:**',
'    -   The main React component. It must be a complete, functional application that provides a beautiful and intuitive UI for all CRUD operations.',
'    -   The main form must include an `<input type="file" />` for image uploads.',
'    -   The component must manage the state for the selected file.',
'    -   The save/update logic must first upload the image file (if a new one is selected) using the `uploadImage` service, then send the resulting URL along with other data to the backend.',
'    -   The list view must display the image for each item using an `<img>` tag.',
'6.  **`package.json`:** A standard `package.json` for the React frontend, including dependencies like `react`, `react-dom`, `firebase`, and any necessary types.',
'7.  **`deploy.sh`:** A simple shell script to deploy both the frontend (Firebase Hosting) and the backend (Firebase Functions).',
'',
'**Output Format:**',
'Your entire response MUST be a single, raw JSON array of objects. Each object must have three string properties: "fileName", "language", and "code".',
'Do not include any markdown formatting (like ```json) or any other text outside of the JSON array.',
].join('\n');


export const MOCK_CODE: GeneratedFile[] = [
    {
        "fileName": "functions/index.js",
        "language": "javascript",
        "code": `const functions = require('firebase-functions');
const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');

// Initialize Firebase Admin SDK
admin.initializeApp();

const app = express();
// Automatically allow cross-origin requests
app.use(cors({ origin: true }));
const db = admin.firestore();

// API endpoint prefix
const api = express.Router();

// --- Notes API Routes ---

// [POST] Create a new note
api.post('/notes', async (req, res) => {
  try {
    const { title, content, imageUrl } = req.body;
    if (!title || !content) {
      return res.status(400).send({ error: 'Title and content are required.' });
    }
    const noteRef = await db.collection('notes').add({ 
      title, 
      content, 
      imageUrl: imageUrl || null,
      createdAt: new Date().toISOString() 
    });
    const newNote = await noteRef.get();
    res.status(201).send({ id: noteRef.id, ...newNote.data() });
  } catch (error) {
    console.error("Error creating note:", error);
    res.status(500).send({ error: 'Something went wrong while creating the note.' });
  }
});

// [GET] Retrieve all notes
api.get('/notes', async (req, res) => {
  try {
    const snapshot = await db.collection('notes').orderBy('createdAt', 'desc').get();
    const notes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.status(200).json(notes);
  } catch (error) {
    console.error("Error fetching notes:", error);
    res.status(500).send({ error: 'Something went wrong while fetching notes.' });
  }
});

// [PUT] Update an existing note
api.put('/notes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, imageUrl } = req.body;

        const updateData = { title, content, imageUrl };

        await db.collection('notes').doc(id).update(updateData);
        res.status(200).send({ message: 'Note updated successfully' });
    } catch (error) {
        console.error("Error updating note:", error);
        res.status(500).send({ error: 'Something went wrong while updating the note.' });
    }
});


// [DELETE] Delete a note
api.delete('/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection('notes').doc(id).delete();
    res.status(200).send({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error("Error deleting note:", error);
    res.status(500).send({ error: 'Something went wrong while deleting the note.' });
  }
});

app.use('/api', api);

exports.main = functions.https.onRequest(app);
`
    },
    {
        fileName: "functions/package.json",
        language: "json",
        code: `{
  "name": "functions",
  "description": "Cloud Functions for Firebase",
  "scripts": {
    "serve": "firebase emulators:start --only functions",
    "shell": "firebase functions:shell",
    "start": "npm run shell",
    "deploy": "firebase deploy --only functions",
    "logs": "firebase functions:log"
  },
  "engines": {
    "node": "18"
  },
  "main": "index.js",
  "dependencies": {
    "cors": "^2.8.5",
    "express": "^4.18.2",
    "firebase-admin": "^11.8.0",
    "firebase-functions": "^4.3.1"
  },
  "devDependencies": {
    "firebase-functions-test": "^3.1.0"
  },
  "private": true
}`
    },
    {
      "fileName": "src/firebaseConfig.js",
      "language": "javascript",
      "code": `// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// IMPORTANT: Replace this with your actual Firebase project configuration.
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);`
    },
    {
        fileName: "src/services/api.ts",
        language: "typescript",
        code: `import { storage } from './firebaseConfig';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// The base URL for your Firebase Functions.
// IMPORTANT: Replace this with your actual function URL from the Firebase console or by creating a .env.local file.
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5001/your-project-id/us-central1/main/api';

export interface Note {
  id: string;
  title: string;
  content: string;
  imageUrl?: string;
  createdAt?: string;
}

export type NewNote = Omit<Note, 'id' | 'createdAt'>;

export const uploadImage = async (file: File): Promise<string> => {
  if (!file) {
    throw new Error("No file provided for upload.");
  }
  const storageRef = ref(storage, \`images/\${file.name}_\${Date.now()}\`);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
};

export const getNotes = async (): Promise<Note[]> => {
  const response = await fetch(\`\${API_BASE_URL}/notes\`);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to fetch notes');
  }
  return response.json();
};

export const addNote = async (note: NewNote): Promise<Note> => {
  const response = await fetch(\`\${API_BASE_URL}/notes\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(note),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to add note');
  }
  return response.json();
};

export const updateNote = async (id: string, note: Partial<NewNote>): Promise<void> => {
    const response = await fetch(\`\${API_BASE_URL}/notes/\${id}\`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update note');
    }
};

export const deleteNote = async (id: string): Promise<void> => {
  const response = await fetch(\`\${API_BASE_URL}/notes/\${id}\`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to delete note');
  }
};
`
    },
    {
        "fileName": "src/App.tsx",
        "language": "typescript",
        "code": `import React, { useState, useEffect, useCallback } from 'react';
import { getNotes, addNote, updateNote, deleteNote, uploadImage, Note, NewNote } from './services/api';

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [currentNote, setCurrentNote] = useState<Partial<NewNote>>({ title: '', content: '' });
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchNotes = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedNotes = await getNotes();
      setNotes(fetchedNotes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentNote.title || !currentNote.content) return;
    setIsSubmitting(true);

    try {
      let imageUrl = editingNoteId ? notes.find(n => n.id === editingNoteId)?.imageUrl : undefined;
      
      if (selectedFile) {
        imageUrl = await uploadImage(selectedFile);
      }
      
      const noteData: Partial<NewNote> = { ...currentNote, imageUrl };

      if (editingNoteId) {
        await updateNote(editingNoteId, noteData);
      } else {
        await addNote(noteData as NewNote);
      }
      
      handleCancelEdit(); // Reset form
      fetchNotes();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save note.');
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const handleEdit = (note: Note) => {
    setEditingNoteId(note.id);
    setCurrentNote({ title: note.title, content: note.content });
  };
  
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await deleteNote(id);
        fetchNotes();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete note.');
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingNoteId(null);
    setCurrentNote({ title: '', content: '' });
    setSelectedFile(null);
    const fileInput = document.getElementById('image') as HTMLInputElement;
    if(fileInput) fileInput.value = "";
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-center text-indigo-400">Notes App</h1>
          <p className="text-center text-gray-400">A simple note-taking application with image uploads.</p>
        </header>
        
        <div className="bg-gray-800 rounded-lg p-6 mb-8 shadow-lg">
          <form onSubmit={handleSave}>
            <h2 className="text-2xl font-semibold mb-4">{editingNoteId ? 'Edit Note' : 'Create a New Note'}</h2>
            <div className="mb-4">
              <label htmlFor="title" className="block text-gray-300 mb-2">Title</label>
              <input 
                id="title" type="text" value={currentNote.title}
                onChange={e => setCurrentNote({...currentNote, title: e.target.value})}
                className="w-full bg-gray-700 text-white rounded-md p-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                placeholder="Note title" required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="content" className="block text-gray-300 mb-2">Content</label>
              <textarea 
                id="content" value={currentNote.content}
                onChange={e => setCurrentNote({...currentNote, content: e.target.value})}
                className="w-full bg-gray-700 text-white rounded-md p-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                rows={4} placeholder="Note content" required
              />
            </div>
             <div className="mb-4">
                <label htmlFor="image" className="block text-gray-300 mb-2">Image</label>
                <input
                    id="image" type="file" accept="image/*"
                    onChange={e => setSelectedFile(e.target.files ? e.target.files[0] : null)}
                    className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-indigo-100 hover:file:bg-indigo-500"
                />
            </div>
            <div className="flex justify-end gap-4">
              {editingNoteId && <button type="button" onClick={handleCancelEdit} className="px-4 py-2 bg-gray-600 rounded-md hover:bg-gray-500 transition-colors disabled:opacity-50" disabled={isSubmitting}>Cancel</button>}
              <button type="submit" className="px-4 py-2 bg-indigo-600 rounded-md hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-wait" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : (editingNoteId ? 'Update Note' : 'Add Note')}
              </button>
            </div>
          </form>
        </div>

        {isLoading && <p className="text-center">Loading notes...</p>}
        {error && <p className="text-center text-red-400 bg-red-900/50 p-3 rounded-md">{error}</p>}
        
        <div className="space-y-4">
          {notes.map(note => (
            <div key={note.id} className="bg-gray-800 rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start gap-4 shadow-md transition-transform hover:scale-[1.01]">
              <div className="flex-grow">
                <h3 className="text-xl font-bold">{note.title}</h3>
                <p className="text-gray-300 whitespace-pre-wrap">{note.content}</p>
                <p className="text-xs text-gray-500 mt-2">Created: {note.createdAt ? new Date(note.createdAt).toLocaleString() : 'N/A'}</p>
              </div>
              <div className="flex items-center gap-4 w-full sm:w-auto">
                 {note.imageUrl && <img src={note.imageUrl} alt={note.title} className="w-20 h-20 object-cover rounded-md" />}
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => handleEdit(note)} className="p-2 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors">Edit</button>
                  <button onClick={() => handleDelete(note.id)} className="p-2 bg-red-600 rounded-md hover:bg-red-500 transition-colors">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
`
    },
    {
      "fileName": "package.json",
      "language": "json",
      "code": `{
  "name": "react-frontend",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "@types/node": "^16.7.13",
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "firebase": "^9.22.1",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1",
    "typescript": "^4.4.2"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "eslintConfig": {
    "extends": [
      "react-app",
      "react-app/jest"
    ]
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}`
    },
    {
        "fileName": "deploy.sh",
        "language": "shell",
        "code": `#!/bin/bash

# This script deploys both the Firebase Functions and the React frontend (Firebase Hosting).

echo "Starting deployment process..."

# Step 1: Deploy Firebase Functions
echo "Deploying Firebase Functions..."
(cd functions && npm install && firebase deploy --only functions)

if [ $? -ne 0 ]; then
    echo "Error: Firebase Functions deployment failed."
    exit 1
fi

echo "Firebase Functions deployed successfully."

# Step 2: Build the React app for production
echo "Building React app for production..."
npm install && npm run build

if [ $? -ne 0 ]; then
    echo "Error: React app build failed."
    exit 1
fi

echo "React app built successfully."

# Step 3: Deploy to Firebase Hosting
echo "Deploying to Firebase Hosting..."
firebase deploy --only hosting

if [ $? -ne 0 ]; then
    echo "Error: Firebase Hosting deployment failed."
    exit 1
fi

echo "Deployment complete! Your application is now live."
`
    }
];
