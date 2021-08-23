import { useContext } from 'react';
import { css } from '@emotion/react';
import { SPRenderElementProps, PlatePluginComponent } from '@udecode/plate';
import { Result } from '../Result/Result.component';
import { ImportDataIconElement } from './ImportDataIcon.component';

import {
  ProgramBlocksContext,
  ProgramBlocksContextValue,
} from '../../../Contexts';

interface ExtendedElementProps {
  'data-href'?: string;
  'data-contenttype'?: string;
  'data-varname'?: string;
}

export type ImportDataElementProps = SPRenderElementProps<ExtendedElementProps>;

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

const providers = ['internal', 'googlespreadsheets', 'other'];

export const ImportDataElement: PlatePluginComponent = (props) => {
  const blocks = useContext<ProgramBlocksContextValue>(ProgramBlocksContext);

  const { attributes, element } = props as ImportDataElementProps;
  const { id: blockId } = element;
  const {
    'data-contenttype': contentType,
    'data-varname': varName,
    'data-provider': provider,
    'data-external-id': externalId,
  } = element;
  return (
    <div {...attributes} contentEditable={false} css={styles}>
      <ImportDataIconElement contentType={contentType} />
      <div>
        <label htmlFor={`${blockId}:provider`}>provider = </label>
        <select
          id={`${blockId}:provider`}
          value={provider}
          onChange={(event) => {
            const changeTo = event.target.value;
            if (
              blockId &&
              blocks &&
              blocks.setBlockProvider &&
              changeTo !== provider
            ) {
              blocks?.setBlockProvider(blockId, changeTo);
            }
          }}
        >
          {providers.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>
      {provider && provider !== 'internal' && (
        <div>
          <label htmlFor={`${blockId}:externalId`}>externalId = </label>
          <input
            id={`${blockId}:externalId`}
            type="text"
            value={externalId}
            onChange={(event) => {
              const changeTo = event.target.value;
              if (
                blockId &&
                blocks &&
                blocks.setBlockExternalId &&
                changeTo !== externalId
              ) {
                blocks?.setBlockExternalId(blockId, changeTo);
              }
            }}
          ></input>
        </div>
      )}
      <div>
        <label htmlFor={`${blockId}:varname`}>var name = </label>
        <input
          id={`${blockId}:varname`}
          type="text"
          onChange={(event) => {
            const changeTo = event.target.value;
            if (
              blockId &&
              blocks &&
              blocks.setBlockVarName &&
              changeTo !== varName
            ) {
              blocks?.setBlockVarName(blockId, changeTo);
            }
          }}
          value={varName}
        />
      </div>
      {blockId && <Result blockId={blockId} />}
    </div>
  );
};
