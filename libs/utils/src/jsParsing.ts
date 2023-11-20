import { parser } from '@lezer/javascript';

export const parseIntegrationFn = (js: string) => {
  const ast = parser.parse(js);
  const cursor = ast.cursor();
  cursor.firstChild(); // down to variable declaration
  cursor.firstChild(); // down to function keyword
  cursor.nextSibling(); // down to function name
  const fnName = js.substring(cursor.from, cursor.to);
  cursor.next(); // equals
  cursor.next(); // arrow function
  cursor.firstChild(); // async
  cursor.next(); // param list
  cursor.firstChild(); // left paren

  const params = new Set<string>();
  while (cursor.name !== ')') {
    cursor.next();
    if (cursor.name === 'VariableDefinition') {
      params.add(js.substring(cursor.from, cursor.to));
    }
  }
  cursor.parent(); // up to param list
  cursor.nextSibling(); // arrow
  cursor.nextSibling(); // block
  console.log(js.substring(cursor.from, cursor.to));

  const envVars = new Set<string>();
  do {
    const cursorText = js.substring(cursor.from, cursor.to);
    if (
      (cursor.name as string) !== 'MemberExpression' ||
      cursorText !== 'process.env'
    )
      continue;
    cursor.nextSibling();
    cursor.nextSibling();
    const envVarString = js.substring(cursor.from, cursor.to);
    envVars.add(envVarString);
  } while (cursor.next());

  return {
    name: fnName,
    envVars: Array.from(envVars),
    params: Array.from(params),
    function_body: '',
  };
};
