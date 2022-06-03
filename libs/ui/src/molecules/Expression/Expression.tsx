import { css } from '@emotion/react';
import {
  FC,
  ReactNode,
  ComponentProps,
  useEffect,
  useRef,
  useState,
} from 'react';
import { CodeError } from '../../atoms';
import { Toggle } from '../../atoms/Toggle/Toggle';

import {
  cssVar,
  display,
  Opacity,
  p32Medium,
  setCssVar,
} from '../../primitives';

const baseWrapperStyles = css({
  width: '60%',
  marginLeft: '60px',
  display: 'grid',
  overflow: 'hidden',
});

const expressionInputStyles = css(p32Medium, {
  color: cssVar('strongTextColor'),
  borderRadius: '8px',
  minWidth: 0,
  padding: '3px 8px',
  ':hover': {
    backgroundColor: cssVar('highlightColor'),
  },
});

const focusedExpressionInputStyles = css({
  backgroundColor: cssVar('highlightColor'),
});

const placeholderOpacity: Opacity = 0.4;

const placeholderStyles = css(p32Medium, {
  cursor: 'text',

  // overlap content (blinking caret) and placeholder
  display: 'grid',
  '> span, ::before': {
    gridArea: '1 / 1',
  },
  '::before': {
    ...display,
    ...p32Medium,
    ...setCssVar('currentTextColor', cssVar('weakTextColor')),
    pointerEvents: 'none',
    content: 'attr(aria-placeholder)',
    opacity: placeholderOpacity,
  },
});

const lineStyles = css({
  whiteSpace: 'pre',
  overflow: 'hidden',
  scrollSnapAlign: 'start',
});

const errorContainerStyles = css({
  alignSelf: 'center',
  justifySelf: 'center',
});

interface VariableEditorProps {
  error?: ComponentProps<typeof CodeError>;
  focused?: boolean;
  placeholder?: string;
  children?: ReactNode;
}

export const Expression = ({
  error,
  focused = false,
  placeholder = '',
  children,
}: VariableEditorProps): ReturnType<FC> => {
  const inputRef = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    if (inputRef.current && !focused) {
      inputRef.current.scrollLeft = 0;
    }
  }, [focused]);

  const [booleanValue, setBooleanValue] = useState(false);

  const handleBooleanUpdate = () => {
    setBooleanValue(!booleanValue);
  };

  return (
    <div
      css={[
        baseWrapperStyles,
        { gridTemplateColumns: error ? '1fr 24px' : '1fr' },
      ]}
    >
      <span
        contentEditable="false"
        css={[
          {
            position: 'absolute',
            marginLeft: '-45px',
            marginTop: '15px',
            contentEditable: 'false',
          },
        ]}
      >
        <Toggle
          active={booleanValue}
          onChange={() => {
            handleBooleanUpdate();
          }}
        />
      </span>
      <div
        contentEditable="false"
        css={[
          expressionInputStyles,
          placeholderStyles,
          focused && focusedExpressionInputStyles,
        ]}
        aria-placeholder={booleanValue.toString()}
      ></div>
      {error && (
        <div contentEditable={false} css={errorContainerStyles}>
          <CodeError {...error} />
        </div>
      )}
    </div>
  );
};
