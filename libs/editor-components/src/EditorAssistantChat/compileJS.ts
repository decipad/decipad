import { TreeCursor } from '@lezer/common';
import { parser } from '@lezer/javascript';

const insertBefore = (code: string, snippet: string, cursor: TreeCursor) => {
  return `${code.substring(0, cursor.from)}${snippet}${code.substring(
    cursor.from
  )}`;
};

export const addReturn = (code: string) => {
  const ast = parser.parse(code);
  const cursor = ast.cursor();

  // Advance from script to first statement
  cursor.next();
  // Advance cursor to last top-level statement
  do {} while (cursor.nextSibling());

  switch (cursor.name) {
    case 'ExpressionStatement': {
      code = insertBefore(code, 'return ', cursor);
      break;
    }
    case 'VariableDeclaration': {
      // Advance down tree one level to let/const declaration
      cursor.next();
      // advance to variable name
      cursor.nextSibling();

      const varName = code.substring(cursor.from, cursor.to);
      code = `${code}; return ${varName}`;
      break;
    }
  }

  return code;
};

export const exfiltrateVariables = (code: string) => {
  const ast = parser.parse(code);
  const cursor = ast.cursor();

  const variables: string[] = [];

  // Advance from script to first statement
  cursor.next();

  do {
    if (cursor.name === 'VariableDeclaration') {
      // Advance down tree one level to let/const declaration
      cursor.next();
      // advance to variable name
      cursor.nextSibling();

      const varName = code.substring(cursor.from, cursor.to);
      variables.push(varName);
      // Move back up one level
      cursor.parent();
    }
  } while (cursor.nextSibling());

  // If there's a return, we want to be before it
  if (cursor.name === 'ReturnStatement') {
    // cursor.prevSibling();
  }

  const varDictString = `
console.log({
${variables
  .map((v) => {
    return `  ${v}: JSON.stringify(${v})`;
  })
  .join(',\n')}
});
`;

  const start = code.substring(0, cursor.from);
  const end = code.substring(cursor.from);

  return `${start}
${varDictString};
${end}`;
};

function fileToString(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event: ProgressEvent<FileReader>) => {
      // Resolve the promise with the file content as a string
      resolve(event.target?.result as string);
    };

    reader.onerror = (error) => {
      // Reject the promise on error
      reject(error);
    };

    // Read the file as text
    reader.readAsText(file);
  });
}

const stringifyFiles = async (files: File[]) => {
  const fileStrings: string[] = [];
  for (const file of files) {
    fileStrings.push(`{
      name: '${file.name}',
      content: "${encodeURI(await fileToString(file))}",
      type: '${file.type}',
    }`);
  }
  return fileStrings.join(',\n');
};

export const compileJS = async (
  code: string,
  files: File[],
  vars: { [name: string]: any }
) => {
  const withReturn = addReturn(code);

  const withExfiltratedVars = exfiltrateVariables(withReturn);

  return `const files = [${await stringifyFiles(files)}];

${Object.entries(vars)
  .map(([name, value]) => `let ${name} = JSON.parse(${JSON.stringify(value)});`)
  .join('\n')}

const getUserFile = (fileName) => {
  const f = files.find((f) => f.name === fileName);
  if (!f) {
    throw new Error('File not found');
  }
  return decodeURI(f.content);
}

${withExfiltratedVars}`;
};
