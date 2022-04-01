import { PlateComponent } from '@decipad/editor-types';
import {css} from '@emotion/react';

const styles = css({
  backgroundColor: 'red',
  padding: 0,
});

export const AutoCompleteMenuAnchor: PlateComponent = ({
  attributes,
  children,
  leaf
}) => {
  console.log('XXXXXXXXXXXXXX 1', {attributes, children, leaf})
  return (
    <span css={styles} {...attributes} data-test="WORKS UWU">{children}</span>
  );
};
