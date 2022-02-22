import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC } from 'react';
import { Button } from '../../atoms';
import { Ellipsis, Placeholder } from '../../icons';
import {
  black,
  cssVar,
  grey300,
  grey700,
  p13Medium,
  p14Regular,
  setCssVar,
  transparency,
} from '../../primitives';
import { identifierNamePattern } from '../../utils/language';
import { useSubmittableInput } from '../../utils/useSubmittableInput';

const transformIdentifierName = (newValue: string): string =>
  newValue.match(identifierNamePattern)?.join('') ?? '';

const spacingStyles = css({
  display: 'grid',
  justifyContent: 'center',

  margin: '34px 0',
});

const wrapperStyles = css({
  border: `1px solid ${grey300.rgb}`,
  borderRadius: '6px',
  boxShadow: `0px 2px 20px ${transparency(grey700, 0.04).rgba}, 0px 2px 8px ${
    transparency(black, 0.02).rgba
  }`,

  maxWidth: '336px',
});

const widgetWrapperStyles = css({
  alignItems: 'center',
  display: 'grid',
  gap: '9px',
  padding: '12px',
});

const bottomBorderStyles = css({
  borderBottom: `1px solid ${grey300.rgb}`,
  borderBottomLeftRadius: '6px',
  borderBottomRightRadius: '6px',
});

const nameWrapperStyles = css({
  alignItems: 'center',
  display: 'flex',
  gap: '4px',
});

const iconWrapperStyles = css({
  svg: {
    height: '16px',
    width: '16px',
  },
});

const inputStyles = css(
  p13Medium,
  setCssVar('currentTextColor', cssVar('weakTextColor')),
  { flexGrow: 1 }
);

const messageWrapperStyles = css(p14Regular, {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '6px',

  padding: '6px 12px',
});

type InputProps = Parameters<typeof useSubmittableInput>[0];

interface InteractiveProps {
  children: React.ReactNode;
  icon?: React.ReactNode;
  name?: InputProps['value'];
  onActionClick?: () => void;
  onChangeName?: InputProps['onChange'];
  readOnly?: boolean;
}

export const Interactive = ({
  children,
  icon = <Placeholder />,
  name = '',
  onActionClick = noop,
  onChangeName = noop,
  readOnly = false,
}: InteractiveProps): ReturnType<FC> => {
  const nameInputProps = useSubmittableInput({
    onChange: onChangeName,
    transform: transformIdentifierName,
    value: name,
  });

  return (
    <div css={spacingStyles}>
      <div css={wrapperStyles}>
        <div css={[widgetWrapperStyles, !readOnly && bottomBorderStyles]}>
          <div css={nameWrapperStyles}>
            <span css={iconWrapperStyles}>{icon}</span>
            <input
              {...nameInputProps}
              css={inputStyles}
              placeholder="VariableName"
              readOnly={readOnly}
            />
            {!readOnly && (
              <span css={iconWrapperStyles}>
                <Ellipsis />
              </span>
            )}
          </div>
          {children}
        </div>
        {!readOnly && (
          <div css={messageWrapperStyles}>
            <span>Want to turn this into code?</span>
            <span>
              <Button
                variant="outline"
                size="extraSlim"
                onClick={onActionClick}
              >
                Make
              </Button>
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
