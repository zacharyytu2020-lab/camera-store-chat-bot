
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

async function verifySearch() {
    const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            messages: [
                { role: 'user', content: 'What is the stock price of Google today?' }
            ]
        })
    });

    if (!response.ok) {
        console.error('Error:', response.status, response.statusText);
        const text = await response.text();
        console.error(text);
        return;
    }

    const data = await response.json();
    console.log('Response:', data);
}

verifySearch();
