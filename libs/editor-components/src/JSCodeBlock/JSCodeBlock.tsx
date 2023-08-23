import { assertElementType, getCodeLineSource } from '@decipad/editor-utils';
import { ELEMENT_JS_CODE_BLOCK, PlateComponent } from '@decipad/editor-types';
import { DraggableBlock } from '../block-management';
// import { CodeEditor } from '@decipad/ui';
import { useWorker } from '@decipad/editor-hooks';
import { useCallback, useEffect, useState } from 'react';
import { ResultMessageType } from '@decipad/safejs';
import { parser } from '@lezer/javascript';
import { useComputer } from '@decipad/react-contexts';
import DeciNumber from '@decipad/number';
import { Result } from '@decipad/language';

const createPreamble = (vars: VariablesMap) => {
  let lines: string[] = [];
  console.log('creaing', vars);

  for (const [name, { type, value }] of vars) {
    console.log(name, value);
    if (value instanceof DeciNumber) {
      lines.push(`const ${name} = ${value.toString()};`);
    }
  }

  return lines.join('\n');
};

type VariablesMap = Map<string, Result.Result>;

export const JSCodeBlock: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_JS_CODE_BLOCK);
  const [result, setResult] = useState<
    | { kind: 'uncalled' }
    | { kind: 'success'; value: string }
    | { kind: 'error'; error: string }
  >({ kind: 'uncalled' });
  const computer = useComputer();
  const definedNames = computer.getNamesDefined();
  const [variables, setVariables] = useState<VariablesMap>(new Map());

  useEffect(() => {
    const subscription = computer.results.subscribe(({ blockResults }) => {
      const v = new Map(variables);
      definedNames.forEach((name) => {
        if (!name.blockId) return;
        const result = blockResults[name.blockId].result;
        if (!result) return;
        v.set(name.name, result);
      });
      setVariables(v);
    });
    return () => subscription.unsubscribe();
  }, [computer]);

  const { id: lineId } = element;
  const worker = useWorker(
    useCallback((msg: ResultMessageType) => {
      setResult({ kind: 'success', value: msg.result });
    }, []),
    useCallback((e) => {
      console.error(e);
      setResult({ kind: 'error', error: e.result.message });
    }, [])
  );

  useEffect(() => {
    let code = getCodeLineSource(element);
    console.log('code', code);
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

    worker?.execute(`${createPreamble(variables)}\n\n${code}`);
  }, [children, variables]);

  return (
    <DraggableBlock
      id={lineId}
      blockKind="codeLine"
      element={element}
      {...attributes}
      dependencyId={lineId}
    >
      <div>
        <hr />
        {children}
        <hr />
        <div
          contentEditable={false}
          style={{ color: result.kind === 'error' ? 'red' : 'inherit' }}
        >
          {result.kind === 'error'
            ? result.error
            : result.kind === 'success'
            ? result.value
            : ':/'}
        </div>
      </div>
    </DraggableBlock>
  );
};
