import { FC, Children } from 'react';
import { PlatePluginComponent } from '@udecode/plate';
import { Result } from './Result.component';
import { CodeBlockElement } from './CodeBlock.component';
import { ImportDataElement } from './ImportData.component';

export interface ModelBlockArgs {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  attributes: any;
  element: {
    blockId: string;
    subType: string;
    mimeType: string;
    varName: string;
    href: string;
  };
  children: typeof Children;
}

export type ModelBlockComponent = (args: ModelBlockArgs) => ReturnType<FC>;

export const ModelBlockElement: PlatePluginComponent = ({
  attributes,
  children,
  element,
}) => {
  // TODO fix types
  const { id: blockId = '', subType } = element;
  let BlockTypeElement: ModelBlockComponent = CodeBlockElement;
  switch (subType) {
    case 'import_data':
      BlockTypeElement = ImportDataElement;
      break;
  }

  return (
    <div>
      <BlockTypeElement attributes={attributes} element={element}>
        {children}
      </BlockTypeElement>
      {blockId && <Result blockId={blockId} />}
    </div>
  );
};
