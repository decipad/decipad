import { RemoteComputer, Program, Result } from '@decipad/remote-computer';
import { AnyElement, MinimalRootEditor, MyEditor } from '@decipad/editor-types';
import { PromiseOrType } from '@decipad/utils';
import { Observable } from 'rxjs';
import { TEditor } from '@udecode/plate-common';

export type ExternalDataUpdate = [string, Result.Result];
export type ExternalDataUpdates = Array<ExternalDataUpdate>;
export type ExternalDataUpdatesObservable = Observable<ExternalDataUpdates>;
export type GetExternalDataFn = (
  editor: TEditor,
  computer: RemoteComputer,
  element: AnyElement
) => ExternalDataUpdatesObservable;

export type InteractiveLanguageElement = {
  getParsedBlockFromElement?: (
    editor: MinimalRootEditor | MyEditor,
    computer: RemoteComputer,
    element: AnyElement
  ) => PromiseOrType<Program>;
  type: string | string[];
  isStructural?: boolean;
  getExternalData$?: GetExternalDataFn;
};
