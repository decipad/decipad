// eslint-disable-next-line no-restricted-imports
import {
  BuildTableArgs,
  buildType,
  InferError,
  Type,
} from '@decipad/language-types';
import { type FullBuiltinSpec } from '../../types';

export const trendFunctor: NonNullable<
  FullBuiltinSpec['functorNoAutomap']
> = async ([thing], arg2, arg3) =>
  Type.combine(
    thing.isColumn(),
    (
      (await thing.cellType?.isScalar('number')) ??
      buildType.impossible(
        InferError.expectedButGot(buildType.column(buildType.number()), thing)
      )
    ).mapType((t) => buildType.trendOf(t)),
    (
      await (thing.cellType?.isTable() ??
        buildType.impossible(
          InferError.expectedButGot(buildType.column(buildType.number()), thing)
        ))
    ).mapType(async (t) =>
      buildType.table({
        ...(t as BuildTableArgs),
        columnTypes: await Promise.all(
          (t.columnTypes ?? []).map(async (cellType) => {
            // if each cell is a number, we recurse
            if (cellType.type === 'number') {
              return trendFunctor([cellType], arg2, arg3);
            }
            return cellType;
          })
        ),
      })
    )
  );
