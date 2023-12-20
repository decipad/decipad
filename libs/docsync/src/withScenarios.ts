import * as Y from 'yjs';
import { instance, parse, object, map, string, type Output } from 'valibot';
import {
  MinimalRootEditor,
  MyElement,
  WithScenarios,
} from '@decipad/editor-types';
import { findNode, setNodes } from '@udecode/plate-common';

const LOCAL_STORAGE_ACTIVE_SCENARIO_KEY = '__DECIPAD_active_scenario';

const scenarioSchema = object({
  name: string(),
  suggestions: map(string(), string()),
});

export type Scenario = Output<typeof scenarioSchema>;

const scenariosSchema = map(string(), scenarioSchema);

export type Scenarios = Output<typeof scenariosSchema>;

export type TScenarioEditor<TEditor extends MinimalRootEditor> = TEditor &
  WithScenarios;

export function withScenarios<TEditor extends MinimalRootEditor>(
  _editor: TEditor,
  doc: Y.Doc
): TScenarioEditor<TEditor> {
  const scenarios = doc.getMap('scenarios');
  const editor = _editor as TScenarioEditor<TEditor>;
  // HACK will break if observeScenarios called from multiple places
  const observeCallback: (() => void)[] = [];

  Object.defineProperty(editor, 'scenarios', {
    get() {
      return scenarios.toJSON();
    },
  });

  editor.setSuggestion = function setSuggestion(
    scenarioId: string,
    suggestionId: string,
    value: string
  ) {
    const scenario = parse(instance(Y.Map), scenarios.get(scenarioId));
    const suggestion = parse(instance(Y.Map), scenario.get('suggestions'));
    suggestion.set(suggestionId, value);
    editor.onChange();
  };

  editor.deleteSuggestion = function deleteSuggestion(
    scenarioId: string,
    suggestionId: string
  ) {
    const scenario = parse(instance(Y.Map), scenarios.get(scenarioId));
    const suggestion = parse(instance(Y.Map), scenario.get('suggestions'));
    suggestion.delete(suggestionId);
    editor.onChange();
  };

  editor.applySuggestion = function applySuggestion(id: string, value: string) {
    console.log('id', id);
    console.log('editor', editor);
    const entry = findNode<MyElement>(editor as any, { match: { id } });
    console.log('entry', entry);
    if (entry) {
      const [, path] = entry;
      setNodes(editor as any, { children: value }, { at: path });
    }
  };

  Object.defineProperty(editor, 'activeScenario', {
    get() {
      return localStorage.getItem(LOCAL_STORAGE_ACTIVE_SCENARIO_KEY);
    },
  });

  editor.setActiveScenario = function setActiveScenario(value) {
    if (value === null) {
      localStorage.removeItem(LOCAL_STORAGE_ACTIVE_SCENARIO_KEY);
    } else {
      localStorage.setItem(LOCAL_STORAGE_ACTIVE_SCENARIO_KEY, value);
    }
    observeCallback.forEach((callback) => callback());

    editor.onChange();
  };

  editor.observeScenarios = function observeScenario(callback: () => void) {
    observeCallback.push(callback);
    scenarios.observeDeep(callback);
  };

  editor.createScenario = function createScenario(id: string, name?: string) {
    const scenario = new Y.Map();
    let _name: string;
    if (name === undefined) {
      const scenarioNames = [...scenarios.values()].map((scenario) =>
        scenario.get('name')
      );
      let i = 1;
      while (scenarioNames.includes(`Scenario ${i}`)) {
        // eslint-disable-next-line no-param-reassign
        i += 1;
      }
      _name = `Scenario ${i}`;
    } else {
      _name = name;
    }

    scenario.set('name', _name);
    scenario.set('suggestions', new Y.Map());
    scenarios.set(id, scenario);
    editor.setActiveScenario(id);
    editor.onChange();
  };

  editor.setScenarioName = function setScenarioName(id: string, name: string) {
    const scenario = parse(instance(Y.Map), scenarios.get(id));
    scenario.set('name', name);
    editor.onChange();
  };

  editor.deleteScenario = function deleteScenario(id: string) {
    scenarios.delete(id);
    if (editor.activeScenario === id) {
      editor.setActiveScenario(null);
    }
    editor.onChange();
  };

  return editor;
}
