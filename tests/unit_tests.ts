import assert from 'node:assert';
import { cn } from '../lib/utils';

// Explaining Unit Testing:
// This script tests a single unit of code: the 'cn' function.
// It verifies that 'cn' correctly merges class names, which is the definition of Unit Testing.

console.log("Running Unit Tests for 'cn' function...");

try {
    // Test Case 1: Simple class merging
    // We expect cn('c1', 'c2') to return 'c1 c2'
    const result1 = cn('c1', 'c2');
    assert.strictEqual(result1, 'c1 c2', "Test Failed: Simple merge failed");
    console.log("✅ Test 1 Passed: Simple merge");

    // Test Case 2: Handling conditional classes (a common use case)
    // We expect cn('c1', false && 'c2', 'c3') to return 'c1 c3'
    const result2 = cn('c1', false && 'c2', 'c3');
    assert.strictEqual(result2, 'c1 c3', "Test Failed: Conditional merge failed");
    console.log("✅ Test 2 Passed: Conditional merge");

    // Test Case 3: Tailwind conflict resolution (what twMerge does)
    // We expect cn('p-4', 'p-2') to return 'p-2' because p-2 overrides p-4
    const result3 = cn('p-4', 'p-2');
    assert.strictEqual(result3, 'p-2', "Test Failed: Tailwind conflict resolution failed");
    console.log("✅ Test 3 Passed: Tailwind conflict resolution");

} catch (error: any) {
    console.error("\n❌ Unit Test Failed:", error.message);
    process.exit(1);
}

// =================================================================
// 2. Testing Chat Logic (More Complex Logic)
// =================================================================
import { formatChatHistory } from '../lib/chat-utils';
console.log("\nRunning Unit Tests for 'formatChatHistory' function...");

try {
    // Test Case 4: Basic conversion
    // Input: [{ role: 'user', content: 'hello' }]
    // Expected: [{ role: 'user', parts: [{ text: 'hello' }] }]
    const input4 = [{ role: 'user', content: 'hello' }];
    const result4 = formatChatHistory(input4);
    assert.deepStrictEqual(result4[0], { role: 'user', parts: [{ text: 'hello' }] }, "Test Failed: Basic conversion");
    console.log("✅ Test 4 Passed: Basic User Message Conversion");

    // Test Case 5: Role conversion (assistant -> model)
    // Input: [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'hey' }]
    const input5 = [
        { role: 'user', content: 'hi' },
        { role: 'assistant', content: 'hey' }
    ];
    const result5 = formatChatHistory(input5);
    assert.strictEqual(result5[1].role, 'model', "Test Failed: Role conversion");
    console.log("✅ Test 5 Passed: 'assistant' role converts to 'model'");

    // Test Case 6: Edge Case - Handling Leading Model Message
    // Gemini crashes if the first message is from the model. Our function should remove it.
    // Input: [{ role: 'assistant', content: 'I am model' }, { role: 'user', content: 'hi' }]
    // Expected: First message in output should be 'user'
    const input6 = [
        { role: 'assistant', content: 'old context' },
        { role: 'user', content: 'hi' }
    ];
    const result6 = formatChatHistory(input6);
    assert.strictEqual(result6[0].role, 'user', "Test Failed: Leading model message not removed");
    assert.strictEqual(result6.length, 1, "Test Failed: Should have removed one message");
    console.log("✅ Test 6 Passed: Removed leading model message (Edge Case handled!)");

    console.log("\n🎉 All 6 Unit Tests Passed!");

} catch (error: any) {
    console.error("\n❌ Unit Test Failed:", error.message);
    process.exit(1);
}
