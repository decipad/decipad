import { CreateChatCompletionRequest } from 'openai';
// System prompt without functions
const system = `Use functions to edit the user's document to meet the user's instruction. 
New document content should be formatted as markdown.
You MUST use "*" as the bullet when formatting unordered lists.`;

export const createMessages = (
  doc: string,
  instruction: string
): CreateChatCompletionRequest['messages'] => {
  const user = `User document: """
${doc}
"""

User instruction: """
${instruction}
"""
`;

  return [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ];
};
