import {
  ELEMENT_CODE_LINE,
  ELEMENT_DISPLAY,
  PlateComponent,
} from '@decipad/editor-types';
import { useResult } from '@decipad/react-contexts';
import { useEditorRef } from '@udecode/plate';
import { CodeResult, DisplayWidgetDropdown } from 'libs/ui/src/organisms';
import { useState } from 'react';

export const Display: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_DISPLAY) {
    throw new Error(`Expression is meant to render expression elements`);
  }
  const [selectedId, setSelectedId] = useState(element.blockId);
  const [openMenu, setOpenMenu] = useState(false);

  const res = useResult(selectedId);

  const editor = useEditorRef();
  const codeLines = editor.children.filter((n) => n.type === ELEMENT_CODE_LINE);
  const codeLinesText = codeLines.map((n) => ({
    id: n.id as string,
    text: n.children[0].text as string,
  }));

  const lineResult = res?.result;

  return (
    <div {...attributes} contentEditable={false}>
      <DisplayWidgetDropdown
        dropdownContent={codeLinesText}
        openMenu={openMenu}
        setOpenMenu={setOpenMenu}
        selectedId={selectedId}
        setSelectedId={setSelectedId}
      >
        {children}
        {lineResult && <CodeResult {...lineResult} variant="inline" />}
      </DisplayWidgetDropdown>
    </div>
  );
};
