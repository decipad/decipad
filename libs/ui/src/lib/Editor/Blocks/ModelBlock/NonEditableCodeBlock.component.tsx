import { css } from '@emotion/react';

interface NonEditableCodeBlockProps {
  code: string;
}

const codeBlockStyles = css({
  borderRadius: '16px',
  padding: '24px',
  backgroundColor: 'rgba(240, 240, 242, 0.2)',
  border: '1px solid #F0F0F2',
  lineHeight: '2.5',
  margin: '16px 0',
  fontFamily: 'monospace',
  boxShadow: '0px 2px 24px -4px rgba(36, 36, 41, 0.06)',
});

export const NonEditableCodeBlockElement = ({
  code,
}: NonEditableCodeBlockProps) => {
  return (
    <div spellCheck={false}>
      <pre css={codeBlockStyles}>{code}</pre>
    </div>
  );
};
