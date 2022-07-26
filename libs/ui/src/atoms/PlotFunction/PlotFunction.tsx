import Fraction from '@decipad/fraction';
import { FC, useEffect, useState } from 'react';

interface PlotFunctionProps {
  fn: (n: Fraction) => Promise<Fraction | undefined>;
  sampleInterval?: Fraction;
  height?: number;
  width?: number;
  marginLeft?: number;
  marginRight?: number;
  marginTop?: number;
  marginBottom?: number;
  minX: Fraction;
  maxX: Fraction;
  lineColor?: string;
}

export const PlotFunction: FC<PlotFunctionProps> = ({
  fn,
  sampleInterval = new Fraction(1, 100),
  minX,
  maxX,
  lineColor = 'black',
  height = 100,
  width = 200,
  marginLeft = 0,
  marginRight = 0,
  marginTop = 0,
  marginBottom = 0,
}) => {
  const [sampleX, setSampleX] = useState<Fraction>(minX);
  const [points, setPoints] = useState<string>('M ');

  useEffect(() => {
    (async () => {
      if (sampleX.compare(maxX) <= 0) {
        const y = await fn(sampleX);
        if (y != null) {
          setPoints((p) => `${p} ${sampleX.valueOf()} ${y.valueOf()}`);
        }
        setSampleX((x) => x.add(sampleInterval));
      }
    })();
  }, [fn, maxX, sampleInterval, sampleX]);

  return (
    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <g>
        <marker
          markerWidth="8"
          markerHeight="8"
          refX="6"
          refY="4"
          orient="auto"
        >
          <path d="M0,0 L8,4 L0,8 L2,4" fill="gray" />
        </marker>
        <line
          x1={marginLeft}
          y1={height / 2}
          x2={width - marginRight}
          y2={height / 2}
          stroke="gray"
          strokeWidth="2"
          markerEnd='url("#markerArrow")'
        />
        <line
          y1={marginBottom}
          x1={width / 2}
          y2={height - marginTop}
          x2={width / 2}
          stroke="gray"
          strokeWidth="2"
          markerEnd='url("#markerArrow")'
        />
        <path stroke={lineColor} strokeWidth="2" fill="none" d={points} />
      </g>
    </svg>
  );
};
