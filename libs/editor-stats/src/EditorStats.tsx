import { FC, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { StatsPopup } from '@decipad/ui';
import { useEditorStats } from '@decipad/react-contexts';

const EditorStats: FC = () => {
  const stats = useEditorStats();

  const computerStatSamples = useMemo(
    () => stats.computerStatSamples.map((s, i) => ({ ...s, _id: i })),
    [stats.computerStatSamples]
  );
  const dataViewStatSamples = useMemo(
    () => stats.dataViewsStatsSamples.map((s, i) => ({ ...s, _id: i })),
    [stats.dataViewsStatsSamples]
  );
  return createPortal(
    <StatsPopup
      {...stats}
      computerStatSamples={computerStatSamples}
      dataViewsStatsSamples={dataViewStatSamples}
    />,
    document.body
  );
};

export default EditorStats;
