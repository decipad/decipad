import Fraction, { isFractionLike } from '@decipad/fraction';
import { useComputer } from '@decipad/react-contexts';
import { FC, useCallback, useEffect, useState } from 'react';
import { PlotFunction } from '../../atoms';
import { CodeResultProps } from '../../types';

type FunctionResultProps = CodeResultProps<'function'>;

const DefaultFunctionResult = () => <span>ƒ</span>;

const defaultMinX = new Fraction(-2);
const defaultMaxX = new Fraction(2);

export const FunctionResult: FC<FunctionResultProps> = ({ type }) => {
  const computer = useComputer();
  const [version, setVersion] = useState<number | undefined>();

  useEffect(() => {
    const sub = computer
      .expressionResult$(
        {
          type: 'ref',
          args: [type.name],
        },
        { version: true }
      )
      .subscribe((r) => {
        setVersion(r.version);
      });

    return () => sub.unsubscribe();
  }, [computer, type.name]);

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
        return new Fraction(value);
      }
      return undefined;
    },
    [computer, type.name]
  );

  if (type.kind === 'function' && type.argCount === 1) {
    return (
      <PlotFunction
        height={25}
        width={50}
        fn={fn}
        minX={defaultMinX}
        maxX={defaultMaxX}
        version={version}
      />
    );
  }
  return <DefaultFunctionResult />;
};
