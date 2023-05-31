import { DraggableBlock } from '@decipad/editor-components';
import {
  ELEMENT_INTEGRATION,
  ImportElementSourcePretty,
  IntegrationTypes,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import {
  CodeResult,
  StructuredInputLines,
  cssVar,
  p12Bold,
  p13Regular,
  p14Regular,
} from '@decipad/ui';
import { css } from '@emotion/react';
import { useComputer } from '@decipad/react-contexts';
import { Archive, Bolt } from 'libs/ui/src/icons';
import { ReactNode, useMemo } from 'react';
import { CodeIntegration } from './CodeIntegration';

function getIntegrationComponent(
  id: string,
  varName: string,
  blockOptions: IntegrationTypes.IntegrationBlock['integrationType']
): ReactNode {
  switch (blockOptions.type) {
    case 'codeconnection':
      return (
        <CodeIntegration
          id={id}
          varName={varName}
          blockOptions={blockOptions}
        />
      );
    default:
      return null;
  }
}

export const IntegrationBlock: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_INTEGRATION);

  const specificIntegration = useMemo(
    () =>
      getIntegrationComponent(
        element.id,
        element.children[0].text,
        element.integrationType
      ),
    [element.children, element.id, element.integrationType]
  );

  const computer = useComputer();
  const blockResult = computer.getBlockIdResult$.use(element.id);

  return (
    <DraggableBlock
      {...attributes}
      element={element}
      blockKind="structured"
      isCentered={true}
    >
      <StructuredInputLines>
        <div css={mainStyles}>
          <div css={nameBubble}>
            <Archive />
            <span css={p14Regular} spellCheck={false}>
              {children}
            </span>
          </div>
          <div css={liveBubble} contentEditable={false}>
            <div>
              <Bolt />
              <span css={p12Bold}>Live</span>
            </div>
            <span css={p13Regular}>
              {ImportElementSourcePretty[element.integrationType.type]}
            </span>
          </div>
          <div contentEditable={false}>{specificIntegration}</div>
        </div>
        <div contentEditable={false} css={codeResultStyles}>
          {blockResult?.result && (
            <CodeResult
              value={blockResult?.result?.value}
              type={blockResult?.result?.type}
            />
          )}
        </div>
      </StructuredInputLines>
    </DraggableBlock>
  );
};

const mainStyles = css({
  width: '100%',
  padding: '4px 8px',
  display: 'flex',
  alignItems: 'stretch',
  gap: '8px',

  '& div': {
    display: 'flex',
    alignItems: 'center',
  },
});

const nameBubble = css({
  padding: '4px 8px',
  borderRadius: '8px',
  gap: '4px',
  backgroundColor: cssVar('liveDataBackgroundColor'),
  '& svg': {
    width: '16px',
    height: '16px',
  },
});

const liveBubble = css({
  backgroundColor: cssVar('iconBackgroundColor'),
  padding: '4px 8px',
  borderRadius: '8px',
  gap: '4px',
  '& div': {
    padding: '0px 2px',
    gap: '2px',
    borderRadius: '4px',
    backgroundColor: cssVar('liveDataBackgroundColor'),
  },
  '& svg': {
    width: '10px',
    height: '10px',
  },
});

const codeResultStyles = css({
  display: 'flex',
});
