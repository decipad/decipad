import { css } from '@emotion/react';
import { InlineNumberElement, PlateComponent } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import { brand700, cssVar } from '@decipad/ui';

export const InlineNumber: PlateComponent = ({
  attributes,
  children,
  ...rest
}) => {
  const element = getDefined(rest?.element as InlineNumberElement);
  const blockId = element.id;

  return (
    <span {...attributes} id={blockId} css={containerStyle}>
      <span contentEditable={false}>{'\u200B'}</span>
      {children}
      <span contentEditable={false}>{'\u200B'}</span>
    </span>
  );
};

const containerStyle = css({
  borderRadius: '9px',
  backgroundColor: `${cssVar('highlightColor')}`,
  color: brand700.rgb,
  paddingLeft: '6px',
  paddingRight: '6px',
});
