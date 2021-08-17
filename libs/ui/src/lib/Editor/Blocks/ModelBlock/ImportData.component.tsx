import { css } from '@emotion/react';
import { ImportDataIconElement } from './ImportDataIcon.component';
import { CodeBlockElement } from './CodeBlock.component';
import { ModelBlockComponent } from './ModelBlock.component';

const styles = css({
  borderRadius: '16px',
  padding: '12px',
  backgroundColor: 'rgba(140, 240, 142, 0.2)',
  border: '1px solid #F0F0F2',
  lineHeight: '2.5',
  margin: '16px 0',
  fontFamily: 'monospace',
  boxShadow: '0px 2px 24px -4px rgba(36, 36, 41, 0.06)',
});

export const ImportDataElement: ModelBlockComponent = ({
  attributes,
  element,
  children,
}) => {
  const { varName, href, mimeType } = element;

  return (
    <div contentEditable={false} css={styles}>
      <ImportDataIconElement mimeType={mimeType} />
      <pre {...attributes}>
        Import data ( varName="{varName}" mimeType="{mimeType}" href="
        {href.substring(0, 10)}...")
        <CodeBlockElement attributes={attributes} element={element}>
          {children}
        </CodeBlockElement>
      </pre>
    </div>
  );
};
