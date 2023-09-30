export const template = `The following is a friendly conversation between a human and a AI. The AI answers as a helpful and obedient programmer.

Human: 'Now consider the following TypeScript Interface for the JSON schema:

\`\`\`typescript
{schema}
\`\`\`

And the initial JSON document:

\`\`\`json
{document}
\`\`\`

Response MUST be formatted in JSON, no comments.

The JSON document you give me MUST respect these rules:

{instructions}

Respond in JSON with a new version of the this document that respects the given schema and: {input}

AI: `;
