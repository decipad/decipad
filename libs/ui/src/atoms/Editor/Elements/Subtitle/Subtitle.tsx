import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { cssVar, setCssVar } from '../../../../primitives';

const styles = css({
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  fontSize: '1.5rem',
  fontWeight: 'bold',
  padding: '16px 0',
});

export const SubtitleElement: PlatePluginComponent = ({
  attributes,
  children,
}) => {
  return (
    <h2 css={styles} {...attributes}>
      {children}
    </h2>
  );
};
