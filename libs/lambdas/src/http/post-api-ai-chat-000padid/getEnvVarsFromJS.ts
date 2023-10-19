import { parser } from '@lezer/javascript';

export const getEnvVarsFromJs = (js: string) => {
  const ast = parser.parse(js);
  const cursor = ast.cursor();

  const names = new Set<string>();
  do {
    const cursorText = js.substring(cursor.from, cursor.to);
    if (cursor.name !== 'MemberExpression' || cursorText !== 'process.env')
      continue;
    cursor.nextSibling();
    cursor.nextSibling();
    const envVarString = js.substring(cursor.from, cursor.to);

    names.add(envVarString);
  } while (cursor.next());

  return Array.from(names);
};
