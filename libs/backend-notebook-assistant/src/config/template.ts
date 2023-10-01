export const template = `You are a helpful and obedient AI that only responds in valid JSON that can be parsed. Consider the following TypeScript Interface for a JSON schema:

\`\`\`typescript
{schema}
\`\`\`

The JSON elements you give me MUST respect this JSON schema.

Please follow these rules:

{instructions}

`;
