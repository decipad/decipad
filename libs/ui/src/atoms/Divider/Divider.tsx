import { css } from '@emotion/react';
import { cssVar } from '../../primitives';
import { divider } from '../../styles/block-alignment';

const styles = css({
  border: 'none',
  boxShadow: `0 0 0 0.5px ${cssVar('highlightColor')}`,
  marginTop: `${divider.paddingTop}`,
});

export const Divider: React.FC = ({ children }) => (
  <div>
    <hr css={styles} />
    {children}
  </div>
);
