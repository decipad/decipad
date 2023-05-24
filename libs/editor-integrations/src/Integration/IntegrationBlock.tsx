import { DraggableBlock } from '@decipad/editor-components';
import {
  ELEMENT_INTEGRATION,
  IntegrationTypes,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { StructuredInputLines, cssVar, p14Regular } from '@decipad/ui';
import { css } from '@emotion/react';
import { Archive } from 'libs/ui/src/icons';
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

  /*
  const specificIntegration = useMemo(
    () =>
      getIntegrationComponent(
        element.id,
        element.children[0].text,
        element.integrationType
      ),
    [element.children, element.id, element.integrationType]
  );
  */

  return (
    <DraggableBlock
      {...attributes}
      element={element}
      blockKind="structured"
      isCentered={true}
    >
      <StructuredInputLines>
        <div css={mainStyles}>
          <div>
            <Archive />
            <span css={p14Regular}>{children}</span>
          </div>
          <CodeIntegration
            id={element.id}
            varName={'dsa'}
            blockOptions={element.integrationType}
          />
        </div>
      </StructuredInputLines>
    </DraggableBlock>
  );
};

const mainStyles = css({
  width: '100%',
  padding: '4px 8px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',

  '& div:first-child': {
    borderRadius: '8px',
    backgroundColor: cssVar('liveDataBackgroundColor'),
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 8px',

    '& *:first-child': {
      width: '16px',
      height: '16px',
    },
  },
});
