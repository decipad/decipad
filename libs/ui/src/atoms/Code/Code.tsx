import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { Number } from '../../icons';
import { codeBlock } from '../../styles';

//
// todo: when inline variables exist we can use this
// to control icons appearing. For now everything is text
// we can use same functionality to style elements differently
//
const isInlineVariable = false;

const styles = css(codeBlock.variableStyles, {
  margin: '0 6px',
  padding: '4px 8px',
  borderRadius: '8px',
});

const inlineStyles = css({
  display: 'inline-flex',
  verticalAlign: 'middle',
  width: 'auto',
  userSelect: 'none',
});

const iconWrapperStyles = css({
  cursor: 'pointer',
  alignSelf: 'center',
  '> svg': {
    height: '16px',
    width: '16px',
  },
});

const dontShowStyles = css({
  display: 'hidden',
});
interface CodeProps {
  readonly children: ReactNode;
}
export const Code = ({ children }: CodeProps): ReturnType<React.FC> => {
  return (
    <code css={[styles, inlineStyles]}>
      <span
        css={isInlineVariable ? iconWrapperStyles : dontShowStyles}
        contentEditable={false}
      >
        <Number />
      </span>
      <span css={isInlineVariable ? css({ paddingLeft: '4px' }) : null}>
        {children}
      </span>
    </code>
  );
};
