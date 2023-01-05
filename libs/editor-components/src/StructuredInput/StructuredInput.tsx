import { IdentifiedError, IdentifiedResult } from '@decipad/computer';
import { ELEMENT_STRUCTURED_IN, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import { brand500, CodeResult, DraggableBlock } from '@decipad/ui';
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
      <div
        {...attributes}
        id={element.id}
        css={{
          borderTop: '1px solid #dadada',
          borderBottom: '1px solid #dadada',
          display: 'flex',
          height: 36,
        }}
      >
        <div
          css={{
            minWidth: '64px',
            margin: '4px',
            backgroundColor: brand500.rgb,
            borderRadius: '8px',
            color: '#323232',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingLeft: '6px',
            paddingRight: '6px',
          }}
        >
          <VarResultContext.Provider value={lineResult}>
            <div>{childrenArray[0]}</div>
          </VarResultContext.Provider>
        </div>
        <div
          css={{
            minWidth: '96px',
            borderLeft: '1px solid #dadada',
            borderRight: '1px solid #dadada',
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
            borderRight: '1px solid #dadada',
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
    </DraggableBlock>
  );
};
