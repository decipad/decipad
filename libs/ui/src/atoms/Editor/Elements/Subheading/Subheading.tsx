import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { cssVar, setCssVar } from '../../../../primitives';

const styles = css({
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  fontSize: '1.25rem',
  fontWeight: 'bold',
  padding: '16px 0',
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
