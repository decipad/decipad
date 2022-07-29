import Fraction, { isFractionLike } from '@decipad/fraction';
import { useComputer } from '@decipad/react-contexts';
import { dequal } from 'dequal';
import { FC, useCallback, useEffect, useState } from 'react';
import type { AST } from '@decipad/computer';
import { debounceTime } from 'rxjs';
import { PlotFunction } from '../../atoms';
import { CodeResultProps } from '../../types';

type FunctionResultProps = CodeResultProps<'function'>;

const DefaultFunctionResult = () => <span>ƒ</span>;

const defaultMaxX = new Fraction(10);
const defaultMaxY = new Fraction(2);
const maxMaxX = new Fraction(9999999999n);
const xStep = new Fraction(10);

export const FunctionResult: FC<FunctionResultProps> = ({ type }) => {
  const computer = useComputer();
  const [version, setVersion] = useState<number | undefined>();
  const [maxX, setMaxX] = useState(defaultMaxX);
  const [maxY, setMaxY] = useState(defaultMaxY);
  const [hightestVariance, setHighestVariance] = useState(0);
  const [hightestVarianceMaxX, setHighestVarianceMaxX] = useState(maxX);
  const [lastFunctionAst, setLastFunctionAst] = useState<
    AST.Node | null | undefined
  >();
  const [finishedRenderVersion, setFinishedRenderVersion] = useState(false);

  useEffect(() => {
    const sub = computer
      .getFunctionDefinition$(type.name)
      .pipe(debounceTime(1000))
      .subscribe((def) => {
        if (def && !dequal(def, lastFunctionAst)) {
          setLastFunctionAst(def);
          setVersion((v) => (v || 0) + 1);
        }
      });

    return () => sub.unsubscribe();
  }, [computer, lastFunctionAst, type.name]);

  useEffect(() => {
    setMaxX(defaultMaxX);
    setMaxY(defaultMaxY);
    setHighestVariance(0);
    setHighestVarianceMaxX(defaultMaxX);
    setFallback(false);
    setFinishedRenderVersion(false);
  }, [version]);

  const fn = useCallback(
    async (n: Fraction): Promise<Fraction | undefined> => {
      const res = await computer.expressionResult({
        type: 'function-call',
        args: [
          {
            type: 'funcref',
            args: [type.name],
          },
          {
            type: 'argument-list',
            args: [
              {
                type: 'literal',
                args: ['number', n],
              },
            ],
          },
        ],
      });
      const { type: resType, value } = res;
      if (resType.kind === 'number' && isFractionLike(value)) {
        const resN = new Fraction(value);
        const absResN = resN.abs();
        if (maxY.compare(absResN) < 0) {
          setMaxY(absResN);
        }
        return resN;
      }
      return undefined;
    },
    [computer, maxY, type.name]
  );

  const [fallback, setFallback] = useState(false);

  const onFinishRender = useCallback(
    (renderedVersion: number, hasValues: boolean, variance: number) => {
      if (finishedRenderVersion) {
        return;
      }
      if (version === renderedVersion && !hasValues) {
        setFallback(true);
      } else if (variance > hightestVariance && maxX.compare(maxMaxX) < 0) {
        setHighestVariance(hightestVariance);
        setHighestVarianceMaxX(maxX);
        setVersion((v) => (v || 0) + 1);
        setMaxX(maxX.mul(xStep.pow(version || 1)));
      } else if (maxX.compare(hightestVarianceMaxX) !== 0) {
        setMaxX(hightestVarianceMaxX);
      }
      setFinishedRenderVersion(true);
    },
    [
      finishedRenderVersion,
      hightestVariance,
      hightestVarianceMaxX,
      maxX,
      version,
    ]
  );

  if (type.kind === 'function' && type.argCount === 1 && !fallback) {
    return (
      <PlotFunction
        height={25}
        width={50}
        fn={fn}
        minX={maxX.neg()}
        maxX={maxX}
        minY={maxY.neg()}
        maxY={maxY}
        version={version}
        onFinishRender={onFinishRender}
      />
    );
  }
  return <DefaultFunctionResult />;
};
