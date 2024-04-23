import * as Y from 'yjs';
import {
  ELEMENT_TAB,
  ELEMENT_VARIABLE_DEF,
  MinimalRootEditor,
  MyTabEditor,
  NotebookValue,
  TabElement,
  TitleElement,
  VariableExpressionElement,
  WithScenarios,
} from '@decipad/editor-types';
import { z } from 'zod';

const scenarioSchema = z.object({
  name: z.string(),
  suggestions: z.map(z.string(), z.string()),
});

export type Scenario = z.infer<typeof scenarioSchema>;

const scenariosSchema = z.map(z.string(), scenarioSchema);

export type Scenarios = z.infer<typeof scenariosSchema>;

export type TScenarioEditor<TEditor extends MinimalRootEditor> = TEditor &
  WithScenarios;

export function withScenarios<TEditor extends MinimalRootEditor>(
  _editor: TEditor,
  doc: Y.Doc
): TScenarioEditor<TEditor> {
  const scenarios = doc.getMap<Y.Map<unknown>>('scenarios');
  const editor = _editor as TScenarioEditor<TEditor>;
  // HACK will break if observeScenarios called from multiple places
  const observeCallback: (() => void)[] = [];

  Object.defineProperty(editor, 'scenarios', {
    get() {
      return scenarios.toJSON();
    },
  });

  const _apply = editor.apply;
  type Apply = typeof editor.apply;

  editor.apply = ((op) => {
    const searchParams = new URLSearchParams(window.location.search);

    const scenarioId = searchParams.get('scenario');
    if (!scenarioId) {
      return _apply(op);
    }

    // Use the "scenario" value as needed
    const scenario = scenarios.get(scenarioId);
    if (!scenario) {
      return _apply(op);
    }
    if (op.type === 'insert_text' || op.type === 'remove_text') {
      let defNode: any;
      let node: any = editor;
      let path = [...op.path];
      let relativePath: number[];
      let offset: number;
      while (path.length > 0) {
        offset = path.shift() as number;
        node = node.children[offset];
        if (node.type === 'def') {
          defNode = node;
          relativePath = [...path];
        }
      }
      if (!defNode) {
        return _apply(op);
      }
      const text = node?.text;
      if (text === undefined) return _apply(op);

      let newText: string;
      switch (op.type) {
        case 'insert_text': {
          newText = text.slice(0, op.offset) + op.text + text.slice(op.offset);
          break;
        }
        case 'remove_text': {
          newText =
            text.slice(0, op.offset) + text.slice(op.offset + op.text.length);
          break;
        }
      }

      while (path.length > 0) {
        offset = path.shift() as number;
        node = node.children[offset];
        if (node.type === 'def') {
          defNode = node;
          relativePath = [...path];
        }
      }

      scenario.get('suggestions').set(defNode.id, newText);

      setTimeout(() => {
        console.log('firstScenario', scenarios.toJSON());
      }, 500);
    }
    return _apply(op);
  }) as Apply;

  // Object.defineProperty(editor, 'children', {
  //   get() {
  //     const scenarioId = new URLSearchParams(window.location.search).get(
  //       'scenario'
  //     );

  //     const scenarioSuggestions = scenarios
  //       .get(scenarioId)
  //       ?.get('suggestions') as Y.Map<string> | undefined;

  //     const children: NotebookValue = [
  //       this.titleEditor.children[0] as TitleElement,
  //       ...(this.tabEditors as MyTabEditor[]).map((subEditor): TabElement => {
  //         const subEditorChildren = subEditor.children.map((el) => {
  //           if (el.type !== ELEMENT_VARIABLE_DEF) {
  //             return el;
  //           }
  //           if (el.variant !== 'expression') {
  //             return el;
  //           }
  //           const hasSuggestion = scenarioSuggestions?.has(el.id);

  //           const newVal = hasSuggestion
  //             ? (scenarioSuggestions!.get(el.id) as string)
  //             : '';
  //           const newEl: VariableExpressionElement = {
  //             ...el,
  //             children: [
  //               el.children[0],
  //               {
  //                 ...el.children[1],
  //                 children: [{ text: newVal }],
  //               },
  //             ],
  //           };

  //           return newEl;
  //         });
  //         return {
  //           type: ELEMENT_TAB,
  //           id: subEditor.id,
  //           children: subEditorChildren,
  //           name: subEditor.tabName,
  //           ...(subEditor.icon != null && { icon: subEditor.icon }),
  //           ...(subEditor.isHidden != null && { isHidden: subEditor.isHidden }),
  //         };
  //       }),
  //     ];
  //     return children;
  //   },
  // });

  editor.setSuggestion = function setSuggestion(
    scenarioId: string,
    suggestionId: string,
    value: string
  ) {
    console.log('setting suggestion', scenarioId, suggestionId, value);
    const scenario = z.instanceof(Y.Map).parse(scenarios.get(scenarioId));
    const suggestion = z.instanceof(Y.Map).parse(scenario.get('suggestions'));
    suggestion.set(suggestionId, value);
    editor.onChange();
  };

  editor.deleteSuggestion = function deleteSuggestion(
    scenarioId: string,
    suggestionId: string
  ) {
    const scenario = z.instanceof(Y.Map).parse(scenarios.get(scenarioId));
    const suggestion = z.instanceof(Y.Map).parse(scenario.get('suggestions'));
    suggestion.delete(suggestionId);
    editor.onChange();
  };

  editor.observeScenarios = function observeScenario(callback: () => void) {
    observeCallback.push(callback);
    scenarios.observeDeep(callback);
  };

  editor.createScenario = function createScenario(id: string, name?: string) {
    console.log('being called');
    const scenario = new Y.Map();
    let _name: string;
    if (name === undefined) {
      const scenarioNames = [...scenarios.values()].map((scenario) => {
        return scenario.get('name') as string;
      });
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
    console.log('scenarios', scenarios.toJSON());
    editor.onChange();
  };

  editor.setScenarioName = function setScenarioName(id: string, name: string) {
    const scenario = z.instanceof(Y.Map).parse(scenarios.get(id));
    scenario.set('name', name);
    editor.onChange();
  };

  editor.deleteScenario = function deleteScenario(id: string) {
    scenarios.delete(id);
    editor.onChange();
  };

  return editor;
}
