import {
  ELEMENT_STRUCTURED_IN_CHILD,
  MyElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { Tooltip } from '@decipad/ui';
import { findNodePath } from '@udecode/plate';
import { FC, ReactNode, useContext } from 'react';
import { useRevertBadVarNames } from '../CodeLine/useRevertBadNames';
import { VarResultContext } from './StructuredInput';

export const StructuredInputChildren: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_STRUCTURED_IN_CHILD);
  const editor = useTEditorRef();

  const path = findNodePath(editor, element);
  if (!path) return null;

  return (
    <div
      {...attributes}
      id={element.id}
      css={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {path[1] === 0 ? (
        <StructuredInputVar element={element}>{children}</StructuredInputVar>
      ) : (
        <>{children}</>
      )}
    </div>
  );
};

const StructuredInputVar: FC<{ children: ReactNode; element: MyElement }> = ({
  element,
  children,
}) => {
  const varResult = useContext(VarResultContext);
  const error = useRevertBadVarNames(element as any, varResult?.id);

  return (
    <Tooltip
      trigger={
        <div
          css={{
            height: 24,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {children}
        </div>
      }
      open={error != null}
    >
      {error}
    </Tooltip>
  );
};
