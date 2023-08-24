import { TreeCursor } from '@lezer/common';
import { parser } from '@lezer/javascript';

const getCursorContent = (code: string, cursor: TreeCursor) => {
  return code.substring(cursor.from, cursor.to);
};

const insertBefore = (code: string, snippet: string, cursor: TreeCursor) => {
  return `${code.substring(0, cursor.from)}${snippet}${code.substring(
    cursor.from
  )}`;
};

const insertAfter = (code: string, snippet: string, cursor: TreeCursor) => {
  return `${code.substring(0, cursor.to)}${snippet}${code.substring(
    cursor.to
  )}`;
};

export const transformArithmetic = (code: string): string => {
  const ast = parser.parse(code);
  const cursor = ast.cursor();

  do {
    if (cursor.name !== 'BinaryExpression') continue;

    cursor.next();
    const lhs = getCursorContent(code, cursor);

    cursor.nextSibling();
    const op = getCursorContent(code, cursor);

    cursor.nextSibling();
    const rhs = getCursorContent(code, cursor);

    cursor.parent();
    const fnCall = `__arithmetic_operation__(${lhs}, "${op}", ${rhs})`;
    const newCode = `${code.substring(0, cursor.from)}${fnCall}${code.substring(
      cursor.to
    )}`;

    return transformArithmetic(newCode);
  } while (cursor.next());

  return code;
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
      code =
        code.substring(0, cursor.from) +
        'return ' +
        code.substring(cursor.from);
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

export const compileJS = (code: string) => {
  const withArithemtic = transformArithmetic(code);
  const withReturn = addReturn(withArithemtic);
  return withReturn;
};
