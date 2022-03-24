import { Children, FC, ReactNode } from 'react';
import { isElement } from 'react-is';
import { css } from '@emotion/react';
import { AutoCompleteMenuItem } from '../../atoms';
import { cssVar, p13Medium, setCssVar } from '../../primitives';

const titleStyles = css(
  p13Medium,
  setCssVar('currentTextColor', cssVar('weakTextColor')),
  { padding: '4px 2px' }
);

const itemsStyles = css({
  padding: '8px 4px',
  display: 'grid',
  rowGap: '16px',
});

interface AutoCompleteMenuGroupProps {
  readonly title: string;
  readonly children?: ReactNode;
}
export const AutoCompleteMenuGroup = ({
  title,
  children,
}: AutoCompleteMenuGroupProps): ReturnType<FC> => {
  return (
    <div role="group">
      <div css={titleStyles}>{title}</div>
      <div css={itemsStyles}>
        {Children.map(children, (child) => {
          if (child == null) {
            return null;
          }
          if (isElement(child) && child.type === AutoCompleteMenuItem) {
            return child;
          }
          console.error(
            'Received child that is not an auto complete menu item',
            child
          );
          throw new Error(
            'Expected all children to be auto complete menu items'
          );
        })}
      </div>
    </div>
  );
};
