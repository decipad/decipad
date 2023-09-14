import { assertElementType, getCodeLineSource } from '@decipad/editor-utils';
import { ELEMENT_JS_CODE_BLOCK, PlateComponent } from '@decipad/editor-types';
import { DraggableBlock } from '../block-management';
// import { CodeEditor } from '@decipad/ui';
import { useWorker } from '@decipad/editor-hooks';
import { useCallback, useEffect, useState } from 'react';
import { ResultMessageType } from '@decipad/safejs';
import { useComputer } from '@decipad/react-contexts';
import DeciNumber from '@decipad/number';
import { Result } from '@decipad/language';
import { DeciNumberString } from './DeciNumberString';
import { compileJS } from './compileJS';
import { VariablesMap, variableMapToJsString } from './compileDeci';
type Result =
  | { kind: 'uncalled' }
  | { kind: 'success'; value: string }
  | { kind: 'error'; error: string };

window.DeciNumber = DeciNumber;

const parseResult = (result: Result) => {
  switch (result.kind) {
    case 'error': {
      return result.error;
    }
    case 'uncalled': {
      return ':/';
    }
    case 'success': {
      try {
        const parsed = JSON.parse(result.value);
        if (
          Object.hasOwn(parsed, '__IS_DECINUMBER__') &&
          parsed.__IS_DECINUMBER__ === true
        ) {
          const deciNumber = new DeciNumber({
            n: parsed.n,
            d: parsed.d,
            s: parsed.s,
            infinite: parsed.infinite,
          });
          return deciNumber.toString();
        } else {
          return result.value;
        }
      } catch (e) {
        return result.value;
      }
    }
  }
};

export const JSCodeBlock: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_JS_CODE_BLOCK);
  const [result, setResult] = useState<Result>({ kind: 'uncalled' });
  const computer = useComputer();
  const [variables, setVariables] = useState<VariablesMap>(new Map());
  const definedNamesOutside = computer.getNamesDefined();

  useEffect(() => {
    const subscription = computer.results.subscribe(({ blockResults }) => {
      const v = new Map(variables);
      // const definedNames = computer.getNamesDefined();
      definedNamesOutside.forEach((name) => {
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
      console.log('LOGS:', msg.logs);
      setResult({ kind: 'success', value: msg.result });
    }, []),
    useCallback((e) => {
      setResult({ kind: 'error', error: e.result.message });
    }, [])
  );

  useEffect(() => {
    let code = getCodeLineSource(element);

    variableMapToJsString(variables).then((variableString) => {
      console.log('variableString', variableString);
      const str = `${DeciNumberString}\n\n${variableString}\n\n${compileJS(
        code
      )}`;
      worker?.execute(str);
    });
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
          {parseResult(result)}
        </div>
      </div>
    </DraggableBlock>
  );
};
