import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { cssVar } from '../../../../primitives';

const styles = css({
  fontSize: '2.25rem',
  fontWeight: 'bold',
  borderBottom: '1px solid',
  borderColor: cssVar('highlightColor'),
  color: cssVar('strongTextColor'),
  paddingBottom: '24px',
  marginBottom: '16px',
});

export const TitleElement: PlatePluginComponent = ({
  attributes,
  children,
  nodeProps,
}) => {
  const root = nodeProps!.styles.root;
  return (
    <h1 css={[styles, root.css]} {...attributes} {...nodeProps}>
      {children}
    </h1>
  );
};
