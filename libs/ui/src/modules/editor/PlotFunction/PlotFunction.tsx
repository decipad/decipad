import DeciNumber, { N } from '@decipad/number';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { DefaultFunctionResult } from '../../../shared/atoms/DefaultFunctionResult/DefaultFunctionResult';

interface PlotFunctionProps {
  fn: (n: DeciNumber) => Promise<DeciNumber | undefined>;
  version: number;
  sampleInterval?: DeciNumber;
  height?: number;
  width?: number;
  maxX: DeciNumber;
  maxY: DeciNumber;
  lineColor?: string;
  onFinishRender: (version: number, variance: number) => void;
}

const updatePath = (oldPath: string, newPart: string): string => {
  if (oldPath.endsWith(newPart)) {
    return oldPath;
  }
  return oldPath + newPart;
};

const margin = 2;

export const PlotFunction: FC<PlotFunctionProps> = ({
  fn,
  version,
  maxX,
  maxY,
  width = 200,
  sampleInterval = maxX.sub(maxX.neg()).div(N(width * 2)),
  lineColor = 'teal',
  height = 100,
  onFinishRender,
}) => {
  const [sampleX, setSampleX] = useState(() => maxX.neg());
  const [points, setPoints] = useState('');
  const [renderPoints, setRenderPoints] = useState<string>('');
  const [variance, setVariance] = useState<[number, number]>([0, 0]);
  const [isDiscontinued, setIsDiscontinued] = useState(false);

  const xScale = useMemo(
    () => N(width).div(maxX.sub(maxX.neg())).valueOf(),
    [maxX, width]
  );

  const yScale = useMemo(
    () => N(height).div(maxY.sub(maxY.neg())).valueOf(),
    [height, maxY]
  );

  const placePoint = useCallback(
    (x: number, y: number): [number, number] => {
      return [
        x * xScale + width / 2,
        height - (y * yScale + height / 2) + margin,
      ];
    },
    [height, width, xScale, yScale]
  );

  const [lastResult, setLastResult] = useState<DeciNumber | undefined>();

  useEffect(() => {
    setSampleX(maxX.neg());
    setPoints('');
    setRenderPoints('');
    setIsDiscontinued(false);
    setVariance([0, 0]);
  }, [maxX]);

  const internalOnFinishRender = useCallback(() => {
    setRenderPoints(points);
    const [varTotal, sampleSize] = variance;
    const newVariance = sampleSize > 0 ? varTotal / sampleSize : 0;
    onFinishRender(version, newVariance);
  }, [onFinishRender, points, variance, version]);

  useEffect(() => {
    let stop = false;
    const req = requestAnimationFrame(async () => {
      if (stop) {
        return;
      }
      if (sampleX.compare(maxX) <= 0) {
        const originalY = await fn(sampleX);
        if (originalY != null) {
          const [x, y] = placePoint(sampleX.valueOf(), originalY.valueOf());
          setLastResult(originalY);
          setPoints((p) => {
            const currentPath = p;
            let newPart: string;
            if (isDiscontinued) {
              newPart = ` M${x},${y}`;
              setIsDiscontinued(false);
            } else {
              newPart = currentPath ? ` L${x},${y}` : `M${x},${y}`;
            }
            return updatePath(currentPath, newPart);
          });
          setVariance((v) => {
            let [newV, sampleSize] = v;
            if (lastResult) {
              newV += lastResult.sub(originalY).abs().valueOf();
              sampleSize += 1;
            }
            return [newV, sampleSize];
          });
        } else if (lastResult) {
          // no result, so let's just move the SVG cursor there
          const [x, y] = placePoint(sampleX.valueOf(), lastResult.valueOf());
          setPoints((p) => updatePath(p, ` M${x},${y}`));
          setIsDiscontinued(true);
        }
        setSampleX((x) => x.add(sampleInterval));
      } else {
        internalOnFinishRender();
      }
    });

    return () => {
      cancelAnimationFrame(req);
      stop = true;
    };
  }, [
    fn,
    internalOnFinishRender,
    isDiscontinued,
    lastResult,
    maxX,
    placePoint,
    sampleInterval,
    sampleX,
    version,
  ]);

  return (
    (renderPoints && (
      <svg
        width={width}
        height={height + margin * 2}
        xmlns="http://www.w3.org/2000/svg"
      >
        <g>
          <line
            x1={0}
            y1={height / 2 + margin}
            x2={width}
            y2={height / 2 + margin}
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
          <path
            stroke={lineColor}
            strokeWidth={2}
            fill="none"
            d={renderPoints}
          />
        </g>
      </svg>
    )) || <DefaultFunctionResult />
  );
};
