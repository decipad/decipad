import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';

const styles = css({
  fontWeight: 'bold',
});

export const BoldLeaf: PlatePluginComponent = ({ children }) => {
  return <span css={styles}>{children}</span>;
};
