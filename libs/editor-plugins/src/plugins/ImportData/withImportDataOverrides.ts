import { WithOverride } from '@udecode/plate';
import { insertImportData } from './insertImportData';
import { isImportDataUrl } from './isImportDataUrl';

export const withImportDataOverrides: WithOverride = (editor) => {
  const { insertData } = editor;

  // eslint-disable-next-line no-param-reassign
  editor.insertData = (data) => {
    console.log('insert data');
    const text = data.getData('text/plain');
    const source = isImportDataUrl(text);
    if (source) {
      console.log('detected import data url', source);
      insertImportData(editor, source, text);
    }
    insertData(data);
  };

  return editor;
};
