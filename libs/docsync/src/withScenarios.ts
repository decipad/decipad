import * as Y from 'yjs';
import { instance, parse, object, map, string, type Output } from 'valibot';
import { MinimalRootEditor, WithScenarios } from '@decipad/editor-types';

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
  editor: TEditor,
  doc: Y.Doc
): TScenarioEditor<TEditor> {
  const scenarios = doc.getMap('scenarios');

  Object.defineProperty(editor, 'scenarios', {
    get() {
      const x: Scenarios = parse(scenariosSchema, scenarios.toJSON());
      return x;
    },
  });

  (editor as TScenarioEditor<TEditor>).setSuggestion = function setScenario(
    scenarioId: string,
    suggestionId: string,
    value: string
  ) {
    const scenario = parse(instance(Y.Map), scenarios.get(scenarioId));
    const suggestion = parse(instance(Y.Map), scenario.get('suggestions'));
    suggestion.set(suggestionId, value);
    editor.onChange();
  };

  (editor as TScenarioEditor<TEditor>).activeScenario = null;

  (editor as TScenarioEditor<TEditor>).setActiveScenario =
    function setActiveScenario(value) {
      (editor as TScenarioEditor<TEditor>).activeScenario = value;
      editor.onChange();
    };

  (editor as TScenarioEditor<TEditor>).observeScenarios =
    function observeScenario(callback: () => void) {
      scenarios.observe(callback);
    };

  (editor as TScenarioEditor<TEditor>).createScenario = function createScenario(
    id: string,
    name = ''
  ) {
    const scenario = new Y.Map();
    scenario.set('name', name);
    scenario.set('suggestions', new Y.Map());
    scenarios.set(id, scenario);
    editor.onChange();
  };

  return editor as TScenarioEditor<TEditor>;
}
