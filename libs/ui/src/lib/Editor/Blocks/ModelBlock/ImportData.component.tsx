import { useState } from 'react';
import { css } from '@emotion/react';
import { ImportDataIconElement } from './ImportDataIcon.component';
import { NonEditableCodeBlockElement } from './NonEditableCodeBlock.component';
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
}) => {
  const { varName: initialVarName, href, mimeType } = element;
  const [varName, setVarName] = useState(initialVarName);

  const code = `${varName} = import_data "${href}"`;

  return (
    <div contentEditable={false} css={styles}>
      <ImportDataIconElement mimeType={mimeType} />
      <input
        type="text"
        onChange={(event) => setVarName(event.target.value)}
        value={varName}
      />
      <pre {...attributes}>
        Import data ( varName="{varName}" mimeType="{mimeType}" href="
        {href.substring(0, 10)}...")
        <NonEditableCodeBlockElement code={code} />
      </pre>
    </div>
  );
};
