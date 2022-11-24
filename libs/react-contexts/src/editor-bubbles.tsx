import { createContext, useContext } from 'react';

export type ShadowCalcReference = {
  numberId: string;
  codeLineId: string;
};

export type ShadowCalcPortal = {
  element: HTMLElement;
  offsetY: number;
};

export type EditingCodeLine = {
  codeLineId: string;
  inlineNumberId: string;
  portal: HTMLElement;
  numberOffsetY: number; // FIXME: not used anymore
};

export type EditorBubblesContextValue = Readonly<{
  editing?: ShadowCalcReference;
  portal?: ShadowCalcPortal;

  setPortal(portal: ShadowCalcPortal): void;
  openEditor(params: ShadowCalcReference): void;
  closeEditor(codeLineId?: string): void;
}>;

const defaultValue: EditorBubblesContextValue = {
  setPortal() {},
  openEditor() {},
  closeEditor() {},
};

export const EditorBubblesContext =
  createContext<EditorBubblesContextValue>(defaultValue);

export const useEditorBubblesContext = (): EditorBubblesContextValue => {
  return useContext(EditorBubblesContext);
};
