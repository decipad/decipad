import { DocSyncEditor } from './docsync';

export const awarenessHandler = (editor: DocSyncEditor) => {
  const { onChange } = editor;

  const onAwarenessChange = () => {
    console.log('AWARENESS:', editor.awareness.getStates());
  };

  const onSafeAwarenessChange = () => {
    try {
      onAwarenessChange();
    } catch (err) {
      console.error(
        'error caught while dealing with editor change for awareness',
        err
      );
    }
  };

  editor.onChange = () => {
    onSafeAwarenessChange();
    onChange();
  };
};
