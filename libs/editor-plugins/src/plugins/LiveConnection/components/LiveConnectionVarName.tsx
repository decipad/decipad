import {
  ELEMENT_LIVE_CONNECTION_VARIABLE_NAME,
  LiveConnectionElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType, useNodePath } from '@decipad/editor-utils';
import { parseSourceUrl, SourceUrlParseResponse } from '@decipad/import';
import { EditableLiveDataCaption } from '@decipad/ui';
import { getDefined } from '@decipad/utils';
import { getNodeString, getParentNode } from '@udecode/plate';
import pluralize from 'pluralize';
import { useMemo } from 'react';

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

  const { sourceName, url } = useMemo(() => {
    const source = parent?.[0].source ?? '';
    const parentUrl = getDefined(parent?.[0].url);

    const sourceParams: SourceUrlParseResponse = (source &&
      parentUrl &&
      parseSourceUrl(source, parentUrl)) || { userUrl: parentUrl };

    const { isRange, range, subsheetName, userUrl } = sourceParams;
    const rangeExplanation =
      subsheetName && subsheetName !== '0'
        ? `(${subsheetName}${isRange ? `, from ${range?.join(' to ')}` : ''})`
        : '';
    return {
      url: userUrl,
      sourceName: `${pluralize.singular(source)} ${rangeExplanation}`,
    };
  }, [parent]);

  return (
    <div {...attributes}>
      <EditableLiveDataCaption
        source={sourceName}
        url={url}
        empty={getNodeString(element).length === 0}
      >
        {children}
      </EditableLiveDataCaption>
    </div>
  );
};
