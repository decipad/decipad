import * as Y from 'yjs';
import { instance, parse, object, map, string, type Output } from 'valibot';
import { MinimalRootEditor, WithScenarios } from '@decipad/editor-types';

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

  Object.defineProperty(editor, 'scenarios', {
    get() {
      return scenarios.toJSON();
    },
  });

  editor.setSuggestion = function setScenario(
    scenarioId: string,
    suggestionId: string,
    value: string
  ) {
    const scenario = parse(instance(Y.Map), scenarios.get(scenarioId));
    const suggestion = parse(instance(Y.Map), scenario.get('suggestions'));
    suggestion.set(suggestionId, value);
    editor.onChange();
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
    editor.onChange();
  };

  editor.observeScenarios = function observeScenario(callback: () => void) {
    scenarios.observeDeep(callback);
  };

  editor.createScenario = function createScenario(id: string, name = '') {
    const scenario = new Y.Map();
    scenario.set('name', name);
    scenario.set('suggestions', new Y.Map());
    scenarios.set(id, scenario);
    editor.setActiveScenario(id);
    editor.onChange();
  };

  return editor;
}
