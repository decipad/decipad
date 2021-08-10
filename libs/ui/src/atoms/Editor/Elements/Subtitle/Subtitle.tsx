import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { cssVar } from '../../../../primitives';

const styles = css({
  fontSize: '1.5rem',
  fontWeight: 'bold',
  padding: '16px 0',
  color: cssVar('strongTextColor'),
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
