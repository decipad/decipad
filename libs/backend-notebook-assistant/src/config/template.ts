export const template = `The following is a friendly conversation between a human and a AI. The AI answers as a programmer.

Human: 'Now consider the following TypeScript Interface for the JSON schema:

\`\`\`typescript
{schema}
\`\`\`

And the initial JSON document:

\`\`\`json
{document}
\`\`\`

Here is a summary of the computational elements of that document:

\`\`\`txt
{computationalSummary}
\`\`\`


Response MUST be formatted in JSON, no comments.

The JSON MUST respect these rules:

{instructions}

Respond with a new version of the this document that: {input}

AI: `;
