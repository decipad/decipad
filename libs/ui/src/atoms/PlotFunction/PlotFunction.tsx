import Fraction from '@decipad/fraction';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';

interface PlotFunctionProps {
  fn: (n: Fraction) => Promise<Fraction | undefined>;
  version?: number;
  sampleInterval?: Fraction;
  height?: number;
  width?: number;
  minX: Fraction;
  maxX: Fraction;
  lineColor?: string;
}

export const PlotFunction: FC<PlotFunctionProps> = ({
  fn,
  version,
  sampleInterval = new Fraction(1, 50),
  minX,
  maxX,
  lineColor = 'teal',
  height = 100,
  width = 200,
}) => {
  if (minX.compare(maxX) > 0) {
    throw new TypeError('minX must be <= maxX');
  }
  const [sampleX, setSampleX] = useState<Fraction>(minX);
  const [points, setPoints] = useState<string>('');

  const scale = useMemo(
    () => new Fraction(width).div(maxX.sub(minX)).valueOf(),
    [maxX, minX, width]
  );

  const placePoint = useCallback(
    (x: number, y: number): [number, number] => {
      return [x * scale + width / 2, height - (y * scale + height / 2)];
    },
    [height, width, scale]
  );

  useEffect(() => {
    setSampleX(minX);
    setPoints('');
  }, [minX, version]);

  useEffect(() => {
    (async () => {
      if (sampleX.compare(maxX) <= 0) {
        const originalY = await fn(sampleX);
        if (originalY != null) {
          const [x, y] = placePoint(sampleX.valueOf(), originalY.valueOf());
          setPoints((p) => {
            if (!p) {
              return `M${x},${y}`;
            }
            return `${p} L${x},${y}`;
          });
        }
        setSampleX((x) => x.add(sampleInterval));
      }
    })();
  }, [fn, maxX, placePoint, sampleInterval, sampleX]);

  return (
    <svg width={width} height={height} xmlns="http://www.w3.org/2000/svg">
      <g>
        <line
          x1={0}
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke="grey"
          strokeWidth="0.5"
        />
        <line
          y1={0}
          x1={width / 2}
          y2={height}
          x2={width / 2}
          stroke="grey"
          strokeWidth="0.5"
        />
        <path stroke={lineColor} strokeWidth={2} fill="none" d={points} />
      </g>
    </svg>
  );
};
