import { useComputer } from '@decipad/react-contexts';
import { SyntaxErrorHighlight } from '../../../ui/src/molecules';
import type { CellPlugin } from '../types';
import { matchCellKind } from '../utils/matchCellKind';

export const seriesPlugin: CellPlugin = {
  query: matchCellKind('series'),
  useEditable: (editable, { path }) => {
    if (!editable) return false;
    const rowIndex = path[path.length - 2];
    return rowIndex === 2;
  },
  useRenderAboveReadOnly: (children, { element }) => {
    const computer = useComputer();

    const parseError = computer.getBlockIdResult$.useWithSelector(
      (elm) => elm?.error,
      element.id
    );

    const parseErrorMessage =
      typeof parseError === 'string' ? parseError : parseError?.message;

    return (
      <SyntaxErrorHighlight
        variant="custom"
        error={parseErrorMessage}
        hideError={!parseErrorMessage}
      >
        {children}
      </SyntaxErrorHighlight>
    );
  },
};
