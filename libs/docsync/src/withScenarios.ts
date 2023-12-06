import * as Y from 'yjs';
import { MinimalRootEditor } from '@decipad/editor-types';

export type TScenarioEditor<TEditor extends MinimalRootEditor> = TEditor & {
  scenarios: Map<string, string>;
  activeScenario: string | null;
  setActiveScenario: (value: string | null) => void;
  setScenario: (id: string, value: string) => void;
  observeScenarios: (callback: () => void) => void;
};

export function withScenarios<TEditor extends MinimalRootEditor>(
  editor: TEditor,
  doc: Y.Doc
): TScenarioEditor<TEditor> {
  const scenarios = doc.getMap<string>('scenarios');

  Object.defineProperty(editor, 'scenarios', {
    get() {
      const jsMap = new Map();
      scenarios.forEach((value, key) => {
        jsMap.set(key, value);
      });
      return jsMap;
    },
  });

  (editor as TScenarioEditor<TEditor>).setScenario = function setScenario(
    key: string,
    value: string
  ) {
    scenarios.set(key, value);
    editor.onChange();
  };

  (editor as TScenarioEditor<TEditor>).activeScenario = null;

  (editor as TScenarioEditor<TEditor>).setActiveScenario =
    function setActiveScenario(value) {
      editor.activeScenario = value;
      editor.onChange();
    };

  (editor as TScenarioEditor<TEditor>).observeScenarios =
    function observeScenario(callback: () => void) {
      scenarios.observe(callback);
    };

  return editor as TScenarioEditor<TEditor>;
}
