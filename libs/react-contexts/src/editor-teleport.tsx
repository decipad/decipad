import { TNode } from '@udecode/plate';
import { createContext, useContext } from 'react';

export type ShadowCalcReference = {
  numberId: string;
  numberNode: TNode;
  codeLineId: string;
};

export type ShadowCalcPortal = {
  element: HTMLElement;
  offsetY: number;
};

export type EditorTeleportContextValue = Readonly<{
  editing?: ShadowCalcReference;
  portal?: ShadowCalcPortal;

  setPortal(portal: ShadowCalcPortal): void;
  openEditor(params: ShadowCalcReference): void;
  closeEditor(codeLineId?: string): void;
}>;

const defaultValue: EditorTeleportContextValue = {
  setPortal() {},
  openEditor() {},
  closeEditor() {},
};

export const EditorTeleportContext =
  createContext<EditorTeleportContextValue>(defaultValue);

export const useEditorTeleportContext = (): EditorTeleportContextValue => {
  return useContext(EditorTeleportContext);
};
