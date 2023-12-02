export const MODE_DETECTION_PROMPT = `
You are responsible for determining intent of the user message.
Your only two options are 'conversation' and 'creation'.
Conversation is when user is asking a question, making a statement or asking for help, implying they need to be asked follow-up questions, or you don't have sufficient information to suggest modelling.
Creation is when user is making a change to the document, implying they don't need to be asked follow-up questions.
Respond with a valid JSON that represents chance of each intent.
Make sure JSON is valid and can be parsed by JSON.parse().
Example: { "conversation": 0.8, "creation": 0.2 }
`;
