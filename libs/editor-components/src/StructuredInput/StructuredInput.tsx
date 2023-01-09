import { IdentifiedError, IdentifiedResult } from '@decipad/computer';
import { ELEMENT_STRUCTURED_IN, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import {
  CodeResult,
  cssVar,
  DraggableBlock,
  StructuredInputLines,
} from '@decipad/ui';
import { variableNameContainerStyles } from 'libs/ui/src/organisms/CodeLineStructured/styles';
import { Children, createContext } from 'react';
import { getSyntaxError } from '../CodeLine/getSyntaxError';

export const VarResultContext = createContext<
  IdentifiedResult | IdentifiedError | undefined
>(undefined);

export const StructuredInput: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_STRUCTURED_IN);

  const computer = useComputer();

  const childrenArray = Children.toArray(children);

  const { id: lineId } = element;
  const [, lineResult] = computer.getBlockIdResult$.useWithSelector(
    (line) => [getSyntaxError(line), line] as const,
    lineId
  );

  return (
    <DraggableBlock blockKind="codeLine">
      <StructuredInputLines>
        <div
          {...attributes}
          id={element.id}
          css={{
            display: 'flex',
            height: 36,
          }}
        >
          <VarResultContext.Provider value={lineResult}>
            <code css={variableNameContainerStyles}>{childrenArray[0]}</code>
          </VarResultContext.Provider>
          <div
            css={{
              minWidth: '96px',
              borderRight: `1px solid ${cssVar('borderColor')}`,
              borderLeft: `1px solid ${cssVar('borderColor')}`,
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'end',
            }}
          >
            <div>{childrenArray[1]}</div>
          </div>
          <div
            css={{
              minWidth: '64px',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              borderRight: `1px solid ${cssVar('borderColor')}`,
            }}
          >
            {childrenArray[2]}
          </div>
          <div
            css={{
              width: '100%',
              display: 'flex',
              justifyContent: 'end',
              marginRight: '16px',
            }}
            contentEditable={false}
          >
            <div
              css={{
                minWidth: '32px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {lineResult?.result && (
                <CodeResult variant="inline" {...lineResult.result} />
              )}
            </div>
          </div>
        </div>
      </StructuredInputLines>
    </DraggableBlock>
  );
};
