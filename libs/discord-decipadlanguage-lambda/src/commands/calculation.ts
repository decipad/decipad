import Boom from '@hapi/boom';
import { CalculationApplicationCommandDataOption } from '../command';

// Update to run Decipad language repl

/* async function runCode(): Promise<string> {
  const data = await tables();
  const entries: string[] = [];
  for await (const entry of allScanPages(data.allowlist)) {
    if (entry) {
      entries.push(entry.id);
    }
  }

  return `Allow list currently consists of:

\`\`\`
${entries.map((entry) => `${entry}\n`)}
\`\`\`

(retrieved at ${new Date()})
  `;
} */

async function runCode(): Promise<string> {
  return `Calculation Result:

\`\`\`
test
\`\`\`
  `;
}

export default function calculation(
  options: CalculationApplicationCommandDataOption[]
): Promise<string> {
  if (options.length !== 1) {
    throw Boom.notAcceptable('calculation command should only have one option');
  }
  const option = options[0];
  switch (option.name) {
    case 'code': {
      return runCode();
    }
    default: {
      throw Boom.notAcceptable(
        `Unknown option ${
          (option as CalculationApplicationCommandDataOption).name
        }`
      );
    }
  }
}
