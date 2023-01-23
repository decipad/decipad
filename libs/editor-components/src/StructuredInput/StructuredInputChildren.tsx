import {
  ELEMENT_STRUCTURED_IN_CHILD,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { cssVar } from '@decipad/ui';
import { css } from '@emotion/react';
import { BlockLengthSynchronizationReceiver } from '../BlockLengthSynchronization/BlockLengthSynchronizationReceiver';

const structuredInputChildrenStyles = css({
  borderRight: `1px solid ${cssVar('borderColor')}`,
  borderLeft: `1px solid ${cssVar('borderColor')}`,
  padding: '8px',
  display: 'flex',
  justifyContent: 'end',
  alignItems: 'center',
  minWidth: '100px',
});

export const StructuredInputChildren: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_STRUCTURED_IN_CHILD);
  return (
    <div css={structuredInputChildrenStyles}>
      <BlockLengthSynchronizationReceiver
        syncGroupName="resultColumn"
        topLevelBlockId={element.id}
      >
        <span
          {...attributes}
          id={element.id}
          css={{ display: 'block', textAlign: 'end' }}
        >
          {children}
        </span>
      </BlockLengthSynchronizationReceiver>
    </div>
  );
};
