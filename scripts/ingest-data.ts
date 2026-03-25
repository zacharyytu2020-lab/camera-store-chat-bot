import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { GoogleGenerativeAI, TaskType } from '@google/generative-ai';

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

// Load environment variables from .env.local
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    console.error('Error: GEMINI_API_KEY is not set in .env.local');
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "text-embedding-004" });

async function ingestData() {
    try {
        const csvPath = path.resolve(__dirname, '../data/cameras.csv');
        const csvContent = fs.readFileSync(csvPath, 'utf-8');

        const records = parse(csvContent, {
            columns: true,
            skip_empty_lines: true,
        });

        console.log(`Found ${records.length} records. Generating embeddings...`);

        const dataWithEmbeddings = [];

        for (const record of records) {
            // Create a text representation of the camera for embedding
            const textToEmbed = `Camera Model: ${record.Model}. Price: $${record.Price}. Resolution: ${record.Megapixels}MP. Sensor: ${record['Sensor Size']}. ISO: ${record['ISO Range']}. Shutter Speed: ${record['Shutter Speed']}.`;

            const result = await model.embedContent({
                content: { role: 'user', parts: [{ text: textToEmbed }] },
                taskType: TaskType.RETRIEVAL_DOCUMENT,
                title: (record as any).Model // Optional but good practice for retrieval_document
            });
            const embedding = result.embedding.values;

            dataWithEmbeddings.push({
                content: textToEmbed,
                metadata: record,
                embedding: embedding,
            });

            process.stdout.write('.'); // Progress indicator
        }

        console.log('\nEmbeddings generated.');

        const outputPath = path.resolve(__dirname, '../data/embeddings.json');
        fs.writeFileSync(outputPath, JSON.stringify(dataWithEmbeddings, null, 2));

        console.log(`Successfully saved embeddings to ${outputPath}`);
    } catch (error) {
        console.error('Error ingesting data:', error);
    }
}

ingestData();
