import { FC } from 'react';
import { createPortal } from 'react-dom';
import { StatsPopup } from '@decipad/ui';

export const EditorStats: FC = () => {
  return createPortal(<StatsPopup />, document.body);
};
