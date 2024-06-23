import { useCallback, useState } from 'react';
import { AllowedPlotValue } from './plotUtils.interface';
import { FlipTableResult, transposeTable } from './transposeTable'; // Import your transpose function here

export const useTableFlip = () => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [flipStatus, setFlipStatus] = useState({ ok: true, reason: '' });

  const doFlipTable = useCallback(
    (data: Array<Record<string, AllowedPlotValue>>): FlipTableResult => {
      if (!isFlipped) {
        setFlipStatus({ ok: true, reason: '' });
        return { data, ok: true };
      }

      const flipResult = transposeTable(data);
      if (flipResult.ok) {
        setFlipStatus({ ok: true, reason: '' });
        const { data, columnNames, columnTypes } = flipResult;
        return {
          data,
          ok: true,
          columnNames,
          columnTypes,
        };
      }

      setFlipStatus({ ok: false, reason: flipResult.reason });
      console.error(flipResult.reason);
      return { data, ok: false, reason: flipResult.reason };
    },
    [isFlipped]
  );

  const toggleFlip = () => {
    setIsFlipped((prevState) => !prevState);
  };

  return { isFlipped, doFlipTable, toggleFlip, flipStatus };
};
