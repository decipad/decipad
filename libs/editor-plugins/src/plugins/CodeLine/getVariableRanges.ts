import { Path, Range } from 'slate';
import { getUsedIdentifiers } from '@decipad/language';

type RangeAndVariableName = Range & { variableName: string };

export const getVariableRanges = (
  code: string,
  path: Path
): RangeAndVariableName[] => {
  return getUsedIdentifiers(code).map((ident) => ({
    anchor: { path, offset: ident.start },
    focus: { path, offset: ident.end },
    variableName: ident.text,
  }));
};
