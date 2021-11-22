import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';

const styles = css({
  fontStyle: 'italic',
});

export const ItalicLeaf: PlatePluginComponent = ({ children }) => {
  return <span css={styles}>{children}</span>;
};
