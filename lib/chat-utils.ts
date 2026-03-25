export type Message = {
    role: string;
    content: string;
};

export type GeminiMessage = {
    role: string;
    parts: { text: string }[];
};

/**
 * Formats chat history for the Gemini API.
 * 
 * Rules:
 * 1. Converts 'assistant' role to 'model'.
 * 2. Wraps content in parts object.
 * 3. Ensures the first message is from 'user' (removes leading model messages).
 */
export function formatChatHistory(messages: Message[]): GeminiMessage[] {
    let history = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
    }));

    // Gemini requires the first message in history to be from the user.
    if (history.length > 0 && history[0].role === 'model') {
        history = history.slice(1);
    }

    return history;
}
