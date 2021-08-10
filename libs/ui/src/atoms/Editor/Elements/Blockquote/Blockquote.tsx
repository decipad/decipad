import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { cssVar, p16Regular } from '../../../../primitives';

const styles = css(p16Regular, {
  color: cssVar('weakTextColor'),
  lineHeight: '1.75',
  borderLeft: '5px solid #332942',
  padding: '8px 24px',
  margin: '16px 0',
});

export const BlockquoteElement: PlatePluginComponent = ({
  attributes,
  children,
}) => {
  return (
    <blockquote css={styles} {...attributes}>
      {children}
    </blockquote>
  );
};
