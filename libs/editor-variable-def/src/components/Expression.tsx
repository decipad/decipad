import { Expression as UIExpression } from '@decipad/ui';
import {
  ELEMENT_EXPRESSION,
  PlateComponent,
  VariableDefinitionElement,
  useTEditorRef,
} from '@decipad/editor-types';
import type { SerializedType } from '@decipad/computer';
import { useSelected } from 'slate-react';
import { getNodeString, getParentNode } from '@udecode/plate';
import { useNodePath } from '@decipad/editor-utils';
import { useMemo } from 'react';
import { useComputer } from '@decipad/react-contexts';
import { formatError } from '@decipad/format';
import { docs } from '@decipad/routing';
import { useDelayedTrue } from '@decipad/react-utils';

const getPlaceHolder = (type: SerializedType | undefined) => {
  if (!type) return '1 km';
  switch (type.kind) {
    case 'string':
      return 'Type here...';
    case 'date':
      switch (type.date) {
        case 'hour':
          return '2001-11-27 17:01';
        case 'day':
          return '2001-11-27';
        case 'month':
          return '2001-11';
        case 'year':
          return '2001';
        default:
          return 'date';
      }
  }
  return '1 km';
};

export const Expression: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  if (element?.type !== ELEMENT_EXPRESSION) {
    throw new Error(`Expression is meant to render expression elements`);
  }

  const path = useNodePath(element);
  const editor = useTEditorRef();
  const parent = useMemo(
    () => path && getParentNode<VariableDefinitionElement>(editor, path)?.[0],
    [editor, path]
  );

  const computer = useComputer();
  const [result, parseError] = computer.getBlockIdResult$.useWithSelector(
    (r) => [r?.result, r?.error?.message],
    parent?.id || ''
  );
  const showParseError = useDelayedTrue(Boolean(parseError));

  const error =
    parseError && showParseError
      ? {
          message: parseError,
          url: docs({}).page({ name: 'errors' }).$,
        }
      : result?.type.kind === 'type-error'
      ? {
          message: formatError('en-US', result.type.errorCause),
          url: docs({}).page({ name: 'errors' }).$,
        }
      : undefined;

  const focused = useSelected();

  return (
    <div {...attributes}>
      <UIExpression
        type={result?.type}
        error={error}
        focused={focused}
        placeholder={
          getNodeString(element)
            ? ''
            : result
            ? getPlaceHolder(result?.type)
            : ''
        }
      >
        {children}
      </UIExpression>
    </div>
  );
};
