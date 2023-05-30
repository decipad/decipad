import { FC, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { StatsPopup } from '@decipad/ui';
import { useEditorStats } from '@decipad/react-contexts';

const EditorStats: FC = () => {
  const stats = useEditorStats();
  const computeRequestSamples = useMemo(
    () => stats.computeRequestSamples.map((s, i) => ({ ...s, _id: i })),
    [stats.computeRequestSamples]
  );
  return createPortal(
    <StatsPopup {...stats} computeRequestSamples={computeRequestSamples} />,
    document.body
  );
};

export default EditorStats;
