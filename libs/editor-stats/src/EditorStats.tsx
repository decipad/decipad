import { FC } from 'react';
import { createPortal } from 'react-dom';
import { StatsPopup } from '@decipad/ui';
import { useEditorStats } from './editorStatsStore';

export const EditorStats: FC = () => {
  const stats = useEditorStats();
  return createPortal(<StatsPopup {...stats} />, document.body);
};
