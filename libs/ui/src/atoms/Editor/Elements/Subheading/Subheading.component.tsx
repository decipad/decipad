import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { cssVar } from '../../../../primitives';

const styles = css({
  fontSize: '1.25rem',
  fontWeight: 'bold',
  padding: '16px 0',
  color: cssVar('strongTextColor'),
});

export const SubheadingElement: PlatePluginComponent = ({
  attributes,
  children,
}) => {
  return (
    <h3 css={styles} {...attributes}>
      {children}
    </h3>
  );
};
