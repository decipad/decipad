import { isElement } from '@udecode/plate-common';
import type { Computer } from '@decipad/computer-interfaces';
import type { MyPlatePlugin } from '@decipad/editor-types';
import {
  ELEMENT_CAPTION,
  ELEMENT_DROPDOWN,
  ELEMENT_EXPRESSION,
  ELEMENT_SLIDER,
  ELEMENT_VARIABLE_DEF,
} from '@decipad/editor-types';
import { createEventInterceptorPluginFactory } from '@decipad/editor-plugin-factories';
import { setSelectionNext } from '@decipad/editor-utils';
import { DECORATION_EXPRESSION_SYNTAX } from '../constants';
import {
  Caption,
  CodeSyntax,
  Expression,
  Slider,
  VariableDef,
} from '../components';
import { createNormalizeVariableDefPlugin } from './createNormalizeVariableDefPlugin';
import { createMigrateElementInputToVariableDefPlugin } from './createMigrateElementInputToVariableDefPlugin';
import { decorateExpression } from '../utils/decorateExpression';
import { createNormalizeSliderPlugin } from './createNormalizeSliderPlugin';
import { Dropdown } from '../components/Dropdown';
import { createNormalizeCaptionPlugin } from './createNormalizeCaptionPlugin';
import { createNormalizeExpressionPlugin } from './createNormalizeExpressionPlugin';
import { createUpdateSuggestionPlugin } from './createUpdateSuggestionsPlugin';

export const createVariableDefPlugin = (
  computer: Computer,
  onUpdateSuggestion: (params: { blockId: string; value: string }) => void
): MyPlatePlugin => ({
  key: ELEMENT_VARIABLE_DEF,
  isElement: true,
  component: VariableDef,
  deserializeHtml: {
    rules: [
      {
        validNodeName: 'div',
        validAttribute: { 'data-type': `var-${ELEMENT_VARIABLE_DEF}` },
      },
    ],
    getNode: (el) => {
      return {
        type: ELEMENT_VARIABLE_DEF,
        variant: el.getAttribute('data-variant'),
        children: el.children, // what to do?
      };
    },
  },
  serializeHtml: ({ element, children }) => {
    if (!isElement(element)) {
      throw new Error('expected element');
    }
    if (element.type !== ELEMENT_VARIABLE_DEF) {
      throw new Error('expected variable definition element');
    }
    return (
      <div
        data-type={`var-${ELEMENT_VARIABLE_DEF}`}
        data-variant={element.variant}
      >
        {children}
      </div>
    );
  },
  plugins: [
    createMigrateElementInputToVariableDefPlugin(),
    createNormalizeVariableDefPlugin(),
    createNormalizeCaptionPlugin(computer)(),
    createNormalizeExpressionPlugin(),
    createUpdateSuggestionPlugin(onUpdateSuggestion)(),
    // createEnterOnExpressionPlugin(),
    {
      key: ELEMENT_CAPTION,
      isElement: true,
      component: Caption,
      deserializeHtml: {
        rules: [{ validAttribute: { 'data-type': 'caption' } }],
      },
      serializeHtml: (props) => <div data-type="caption">{props.children}</div>,
    },
    {
      key: ELEMENT_EXPRESSION,
      isElement: true,
      component: Expression,
      deserializeHtml: {
        rules: [
          {
            validNodeName: 'caption',
            validAttribute: { 'data-type': 'expression' },
          },
        ],
      },
      serializeHtml: (props) => (
        <div data-type="expression">{props.children}</div>
      ),
    },
    {
      key: ELEMENT_DROPDOWN,
      isElement: true,
      component: Dropdown,
      deserializeHtml: {
        rules: [
          {
            validNodeName: 'caption',
            validAttribute: { 'data-type': 'expression' },
          },
        ],
      },
      serializeHtml: (props) => (
        <div data-type="expression">{props.children}</div>
      ),
    },
    {
      key: DECORATION_EXPRESSION_SYNTAX,
      type: DECORATION_EXPRESSION_SYNTAX,
      isLeaf: true,
      decorate: (editor, plugin) => decorateExpression(editor)(editor, plugin),
      component: CodeSyntax,
    },
    {
      key: ELEMENT_SLIDER,
      isVoid: true,
      isElement: true,
      component: Slider,
      deserializeHtml: {
        rules: [
          {
            validNodeName: 'div',
            validAttribute: { 'data-type': ELEMENT_SLIDER },
          },
        ],
      },
      serializeHtml: (props) => (
        <div data-type={ELEMENT_SLIDER}>{props.children}</div>
      ),
    },
    createNormalizeSliderPlugin(),
    createEventInterceptorPluginFactory({
      name: 'INTERCEPT_VAR_DEF',
      elementTypes: [
        ELEMENT_VARIABLE_DEF,
        ELEMENT_CAPTION,
        ELEMENT_EXPRESSION,
        ELEMENT_DROPDOWN,
      ],
      interceptor: (editor, entry, event) => {
        if (event.type === 'on-enter' && entry[0].type === ELEMENT_DROPDOWN) {
          return false;
        }
        if (
          event.type !== 'on-enter' ||
          entry[0].type === ELEMENT_VARIABLE_DEF
        ) {
          return true;
        }
        setSelectionNext(editor, entry);
        return true;
      },
    })(),
  ],
});
