import { Editor } from 'slate';
import { PlateRenderLeafProps } from '@udecode/plate-core';
import { ATTRIBUTE_DECILIVEDOC_VARNAME } from './defaults';

export const renderLiveDocLeaf =
  (editor: Editor) => (props: PlateRenderLeafProps) => {
    const { leaf, attributes, children, parent } = props;

    const varName = parent && parent[ATTRIBUTE_DECILIVEDOC_VARNAME];
    if (varName) {
      return <span>${varName}</span>;
    }
    return <span {...attributes}>{children}</span>;
  };
