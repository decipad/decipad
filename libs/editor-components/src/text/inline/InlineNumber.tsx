import { css } from '@emotion/react';
import { InlineNumberElement, PlateComponent } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import {
  brand500,
  brand700,
  cssVar,
  shortAnimationDuration,
  Tooltip,
} from '@decipad/ui';
import {
  useDeleteEmptyInlineNumber,
  useEditInlineNumberName,
  useInlineNumberSyntaxFixer,
} from './InlineNumber.hooks';
import { useIsEditorReadOnly } from '@decipad/react-contexts';

export const InlineNumber: PlateComponent = ({
  attributes,
  children,
  ...rest
}) => {
  const element = getDefined(rest?.element as InlineNumberElement);
  const blockId = element.id;
  const hasName = element.name.length > 0;

  useDeleteEmptyInlineNumber(element);
  useInlineNumberSyntaxFixer(element);

  const isPublished = useIsEditorReadOnly();
  const { isEditing, allowNameEditing } = useEditInlineNumberName(element);
  const hasTooltip = hasName && !isEditing;

  const spanStyle = isPublished
    ? publishedStyle
    : css(
        hasName ? namedStyle : unnamedStyle(isEditing),
        isEditing ? {} : { cursor: 'pointer' }
      );

  const bubbleElement = (
    <span
      data-highlight-changes
      {...attributes}
      id={blockId}
      css={spanStyle}
      onClick={allowNameEditing}
      data-testid="inline-number-element"
    >
      <span contentEditable={false}>{'\u2060'}</span>
      {children}
      <span contentEditable={false}>{'\u2060'}</span>
    </span>
  );

  return (
    <Tooltip trigger={bubbleElement} open={hasTooltip ? undefined : false}>
      {element.name}
    </Tooltip>
  );
};

const containerStyle = css({
  borderRadius: '9px',
  paddingLeft: '5px',
  paddingRight: '5px',
  transition: `color ${shortAnimationDuration} ease-out, background-color ${shortAnimationDuration} ease-out`,
});

const namedStyle = css(containerStyle, {
  backgroundColor: brand500.rgb,
  color: brand700.rgb,
});

const unnamedStyle = (isEditing: boolean) =>
  css(containerStyle, {
    backgroundColor: cssVar('highlightColor'),
    color: cssVar('strongTextColor'),
    // textDecoration: isEditing ? 'none' : 'underline',
    // textDecorationStyle: 'wavy',
    // textDecorationColor: blue200.rgb,
  });

const publishedStyle = css(containerStyle, {
  cursor: 'pointer',
  fontWeight: 500,
  color: cssVar('strongTextColor'),

  ':hover': {
    backgroundColor: cssVar('highlightColor'),
    color: brand700.rgb,
  },
});
