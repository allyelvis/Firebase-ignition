import type { GeneratedFile } from './types';

// FIX: Re-structured the prompt into an array of strings to avoid potential parsing issues with large template literals in some development environments.
export const GEMINI_PROMPT = (description: string) => [
'You are an expert Firebase and React developer. Your task is to generate a complete set of files for a web application based on a user\'s description.',
`The user wants to build: "${description}".`,
'',
'Generate the following files:',
'1.  **Firebase Functions (`functions/index.js`):**',
'    - Use Node.js with Express.',
'    - Set up CORS correctly.',
'    - For each data collection described, create full CRUD (Create, Read, Update, Delete) API endpoints.',
'    - Assume Firestore is initialized as \'admin.firestore()\'.',
'    - Include helpful comments.',
'',
'2.  **React Frontend Service (`src/services/api.ts`):**',
'    - A TypeScript file.',
'    - Create functions to call the Firebase Function endpoints for all CRUD operations.',
'    - Use the \'fetch\' API.',
'    - Define TypeScript interfaces for the data models.',
'    - Assume the base URL for the functions is available as an environment variable.',
'',
'3.  **Main React Component (`src/App.tsx`):**',
'    - A complete, functional React component using TypeScript and hooks (`useState`, `useEffect`).',
'    - It should provide a UI for all CRUD operations (e.g., a form to add items, a list to display items with edit and delete buttons).',
'    - Style the component beautifully using Tailwind CSS. Make it look professional and modern. Use a dark theme.',
'',
'4.  **Package JSON (`package.json`):**',
'    - A basic package.json for the React frontend, including dependencies like \'react\', \'react-dom\'.',
'',
'5.  **Firebase Functions Package JSON (`functions/package.json`):**',
'    - A package.json for the functions directory, including \'firebase-functions\', \'firebase-admin\', \'express\', and \'cors\'.',
'',
'6.  **Deployment Script (`deploy.sh`):**',
'    - A simple shell script to deploy both the frontend hosting and the functions.',
'',
'**Output format:**',
'Return a single JSON array of objects. Each object must have three properties: "fileName", "language", and "code".',
'Do not include any markdown formatting like ```json in your response. The response must be a raw JSON string.',
].join('\n');


export const MOCK_CODE: GeneratedFile[] = [
    {
        "fileName": "functions/index.js",
        "language": "javascript",
        "code": `const functions = require('firebase-functions');
const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');

admin.initializeApp();

const app = express();
app.use(cors({ origin: true }));
const db = admin.firestore();

// --- Notes API ---

// Create Note
app.post('/notes', async (req, res) => {
  try {
    const { title, content } = req.body;
    const noteRef = await db.collection('notes').add({ title, content, createdAt: new Date() });
    res.status(201).send({ id: noteRef.id });
  } catch (error) {
    res.status(500).send({ error: 'Something went wrong' });
  }
});

// Get all Notes
app.get('/notes', async (req, res) => {
  try {
    const snapshot = await db.collection('notes').orderBy('createdAt', 'desc').get();
    const notes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.status(200).json(notes);
  } catch (error) {
    res.status(500).send({ error: 'Something went wrong' });
  }
});

// Update Note
app.put('/notes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content } = req.body;
        await db.collection('notes').doc(id).update({ title, content });
        res.status(200).send({ message: 'Note updated successfully' });
    } catch (error) {
        res.status(500).send({ error: 'Something went wrong' });
    }
});


// Delete Note
app.delete('/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection('notes').doc(id).delete();
    res.status(200).send({ message: 'Note deleted successfully' });
  } catch (error) {
    res.status(500).send({ error: 'Something went wrong' });
  }
});

exports.api = functions.https.onRequest(app);
`
    },
    {
        fileName: "src/services/api.ts",
        language: "typescript",
        code: `// IMPORTANT: Replace with your actual Firebase Function URL
const API_BASE_URL = 'YOUR_FIREBASE_FUNCTION_URL/api';

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt?: Date;
}

export interface NewNote {
  title: string;
  content: string;
}

export const getNotes = async (): Promise<Note[]> => {
  const response = await fetch(\`\${API_BASE_URL}/notes\`);
  if (!response.ok) throw new Error('Failed to fetch notes');
  return response.json();
};

export const addNote = async (note: NewNote): Promise<{ id: string }> => {
  const response = await fetch(\`\${API_BASE_URL}/notes\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(note),
  });
  if (!response.ok) throw new Error('Failed to add note');
  return response.json();
};

export const updateNote = async (id: string, note: Partial<NewNote>): Promise<void> => {
    const response = await fetch(\`\${API_BASE_URL}/notes/\${id}\`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note),
    });
    if (!response.ok) throw new Error('Failed to update note');
};

export const deleteNote = async (id: string): Promise<void> => {
  const response = await fetch(\`\${API_BASE_URL}/notes/\${id}\`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete note');
};
`
    }
];