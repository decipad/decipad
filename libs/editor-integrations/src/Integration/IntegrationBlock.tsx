import { DraggableBlock } from '@decipad/editor-components';
import {
  ELEMENT_INTEGRATION,
  ImportElementSourcePretty,
  IntegrationTypes,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import {
  StructuredInputLines,
  cssVar,
  p12Bold,
  p13Regular,
  p14Regular,
} from '@decipad/ui';
import { css } from '@emotion/react';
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
            <span css={p14Regular} spellCheck={false}>
              {children}
            </span>
          </div>
          <div contentEditable={false}>
            <div>
              <Bolt />
              <span css={p12Bold}>Live</span>
            </div>
            <span css={p13Regular}>
              {ImportElementSourcePretty[element.integrationType.type]}
            </span>
          </div>
          {specificIntegration}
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

  // Name bubble
  '& div:first-of-type': {
    padding: '4px 8px',
    borderRadius: '8px',
    gap: '4px',
    backgroundColor: cssVar('liveDataBackgroundColor'),
    '& svg': {
      width: '16px',
      height: '16px',
    },
  },

  // Integration type bubble
  '& div:last-of-type': {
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
  },
});
