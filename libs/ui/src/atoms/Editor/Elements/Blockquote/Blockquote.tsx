import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { cssVar, p16Regular, setCssVar } from '../../../../primitives';

const styles = css(p16Regular, {
  ...setCssVar('currentTextColor', cssVar('weakTextColor')),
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
