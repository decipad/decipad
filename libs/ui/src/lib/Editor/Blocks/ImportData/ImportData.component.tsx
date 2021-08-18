import { useState } from 'react';
import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { Result } from '../Result/Result.component';
import { ImportDataIconElement } from './ImportDataIcon.component';

interface ImportDataElementArg {
  id: string;
  subType: string;
  contentType: string;
  varName: string;
  href: string;
}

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

export const ELEMENT_IMPORT_DATA = 'import-data';

export const ImportDataElement: PlatePluginComponent = ({
  attributes,
  element,
}) => {
  const {
    id: blockId,
    varName: initialVarName,
    href,
    contentType,
  } = element as ImportDataElementArg;
  const [varName, setVarName] = useState(initialVarName);

  return (
    <div contentEditable={false} css={styles}>
      <ImportDataIconElement contentType={contentType} />
      <input
        type="text"
        onChange={(event) => setVarName(event.target.value)}
        value={varName}
      />
      <pre {...attributes}>
        Import data ( varName="{varName}" contentType="{contentType}" href="
        {href.substring(0, 10)}...")
      </pre>
      {blockId && <Result blockId={blockId} />}
    </div>
  );
};
