import { GoogleGenerativeAI, TaskType } from "@google/generative-ai"
import { NextRequest, NextResponse } from "next/server"
import path from 'path'
import fs from 'fs'
import computeCosineSimilarity from 'compute-cosine-similarity'
import { formatChatHistory } from "@/lib/chat-utils"

// Helper to load embeddings
function loadEmbeddings() {
    try {
        const filePath = path.join(process.cwd(), 'data', 'embeddings.json');
        if (!fs.existsSync(filePath)) return [];
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(fileContent);
    } catch (e) {
        console.error("Failed to load embeddings:", e);
        return [];
    }
}

export async function POST(req: NextRequest) {
    try {
        const apiKey = process.env.GEMINI_API_KEY
        if (!apiKey) {
            return NextResponse.json(
                { error: "GEMINI_API_KEY is not set" },
                { status: 500 }
            )
        }

        const { messages } = await req.json()
        const lastMessage = messages[messages.length - 1]
        const userQuery = lastMessage.content

        const genAI = new GoogleGenerativeAI(apiKey)
        const embedModel = genAI.getGenerativeModel({ model: "text-embedding-004" })
        const chatModel = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            tools: [{ googleSearch: {} } as any]
        })

        // 1. Generate embedding for user query
        let contextText = ""
        try {
            const result = await embedModel.embedContent({
                content: { role: 'user', parts: [{ text: userQuery }] },
                taskType: TaskType.RETRIEVAL_QUERY
            })
            const queryEmbedding = result.embedding.values

            // 2. Find similar items
            const db = loadEmbeddings()
            if (db.length > 0) {
                const similarities = db.map((item: any) => ({
                    ...item,
                    similarity: computeCosineSimilarity(queryEmbedding, item.embedding)
                }))

                // Sort by similarity (descending) and take top 3
                const topResults = similarities
                    .sort((a: any, b: any) => b.similarity - a.similarity)
                    .slice(0, 3)

                contextText = topResults.map((item: any) => item.content).join("\n\n")
            }
        } catch (err) {
            console.error("Error during RAG retrieval:", err)
            // Continue without context if retrieval fails
        }

        // 3. Construct System Instruction with Context
        const systemInstructionText = `You are a helpful camera store assistant. 
        Use the following CONTEXT to answer the user's question. 
        If the answer is not in the context, you can use your general knowledge, but prioritize the specific data provided.
        
        CONTEXT:
        ${contextText}
        `

        // 4. Prepare History
        const messagesForHistory = messages.slice(0, -1);
        const history = formatChatHistory(messagesForHistory);

        const chat = chatModel.startChat({
            history: history,
            systemInstruction: {
                role: 'system',
                parts: [{ text: systemInstructionText }]
            },
        })

        const result = await chat.sendMessage(userQuery)
        const response = await result.response
        const text = response.text()

        return NextResponse.json({ text })
    } catch (error: unknown) {
        console.error("Error calling Gemini API:", error)
        const errorMessage = error instanceof Error ? error.message : "Internal Server Error"
        return NextResponse.json(
            { error: errorMessage },
            { status: 500 }
        )
    }
}
