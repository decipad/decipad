import { useMemo } from 'react';
import { getParentNode } from '@udecode/plate';
import {
  ELEMENT_LIVE_CONNECTION_VARIABLE_NAME,
  LiveConnectionElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType, useNodePath } from '@decipad/editor-utils';
import { EditableLiveDataCaption } from '@decipad/ui';
import { parseSourceUrl, SourceUrlParseResponse } from '@decipad/import';
import pluralize from 'pluralize';

export const LiveConnectionVarName: PlateComponent = ({
  element,
  attributes,
  children,
}) => {
  assertElementType(element, ELEMENT_LIVE_CONNECTION_VARIABLE_NAME);
  const path = useNodePath(element);
  const editor = useTEditorRef();
  const parent = useMemo(
    () => path && getParentNode<LiveConnectionElement>(editor, path),
    [editor, path]
  );

  const source = parent?.[0].source ?? '';
  const url = parent?.[0].url;
  const sourceName = useMemo(() => {
    const sourceParams =
      (source && url && parseSourceUrl(source, url)) ||
      ({} as SourceUrlParseResponse);
    const { isRange, range } = sourceParams;
    return (
      pluralize.singular(source) +
      (isRange ? ` (from ${range?.join(' to ')})` : '')
    );
  }, [source, url]);

  return (
    <div {...attributes}>
      <EditableLiveDataCaption source={sourceName} url={url}>
        {children}
      </EditableLiveDataCaption>
    </div>
  );
};
