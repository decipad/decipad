import { CreateChatCompletionRequest } from 'openai';
// System prompt without functions
// const system = `You creatively combine the patterns in the DeciLang examples with elements from the User document to produce helpful code snippets that help the user achieve their goal. Provide completions only, with no commentary`;
const system = `You creatively combine the patterns in the DeciLang examples with elements from the User document to produce helpful function calls that help the user achieve their goal.`;

export const createMessages = (
  doc: string,
  instruction: string
): CreateChatCompletionRequest['messages'] => {
  const user = `Example decilang document: """
Bullet point list example:

* first item
* second item

Unit conversion example

\`\`\`decilang
300kg in lbs
£20 in USD
40USD in €
\`\`\`

Create a table:

\`\`\`decilang
MyTable = {
  Column1 = [1, 2, 3]
  Column2 = Column1 * 2
}
\`\`\`

"""

User goal: """
${instruction}
"""

User document: """
${doc}
"""`;

  return [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ];
};
