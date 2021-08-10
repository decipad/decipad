import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { cssVar } from '../../../../primitives';

const codeStyles = css({
  borderRadius: '100px',
  fontFamily: 'monospace',
  backgroundColor: cssVar('highlightColor'),
  padding: '6px 12px',
  margin: '0 6px',
});

export const CodeLeaf: PlatePluginComponent = ({ attributes, children }) => {
  return (
    <code css={codeStyles} {...attributes}>
      {children}
    </code>
  );
};
