import React, { FC, useMemo, useState } from 'react';
import { css } from '@emotion/react';
import { deciCodeThemeLight } from 'libs/ui/src/primitives';
import ReactCodeMirror, { EditorView } from '@uiw/react-codemirror';

import { deciLang } from 'codemirror-lang-deci-lang';
import {
  AST,
  createRemoteComputerClient,
  materializeResult,
} from '@decipad/remote-computer';
import { Token, tokenize } from '@decipad/computer';
import {
  getBuiltinsForAutocomplete,
  operators,
  parseBlockOrThrow,
} from '@decipad/language';
import { Block } from 'libs/language-interfaces/src/AST';
// import { serializeDeciNumber } from 'libs/compute-backend-js/src/serializableResult';
import { autocompletion } from '@codemirror/autocomplete';
import { initialReservedWords } from 'libs/language/src/grammar/nearley/deci-language-grammar-generated';

interface CalcBlockProps {
  placeholder?: string;
  children?: string;
}

console.log('getBuiltinsForAutocomplete() :', getBuiltinsForAutocomplete());

const completions = [
  ...getBuiltinsForAutocomplete().map((x) => ({
    ...x,
    type: x.kind,
    label: x.name,
    displayLabel: x.syntax,
    info: `${x.syntax}\n${x.example}`,
    apply: (
      view: EditorView,
      completion: Completion,
      from: number,
      to: number
    ) => {
      const text = completion.displayLabel || completion.label;
      const parenIndex = text.indexOf('(');
      if (parenIndex === -1) {
        view.dispatch({
          changes: { from, to, insert: text },
        });
      } else {
        view.dispatch({
          changes: { from, to, insert: text },
          selection: {
            anchor: from + parenIndex + 1,
            head: text.lastIndexOf(')') + from,
          },
        });
      }
    },
  })),
  // ...[...initialReservedWords].map((word) => ({
  //   label: word,
  //   type: 'keyword',
  // })),
  ...Object.entries(operators).map(([key, value]) => ({
    type: 'function',
    label: key,
    displayLabel: value.syntax,
    apply: (view: EditorView, completion, from: number, to: number) => {
      const text = completion.displayLabel || completion.label;
      const parenIndex = text.indexOf('(');
      if (parenIndex === -1) {
        view.dispatch({
          changes: { from, to, insert: text },
        });
      } else {
        view.dispatch({
          changes: { from, to, insert: text },
          selection: { anchor: from + parenIndex + 1 },
        });
      }
    },
    // detail: `${value.explanation}`,
    // info: `${value.syntax}\n${value.example}`,
    // detail: () => {
    //   const ul = document.createElement('ul');
    //   const syntaxLi = document.createElement('li');
    //   syntaxLi.textContent = value.syntax;
    //   const exampleLi = document.createElement('li');
    //   exampleLi.textContent = value.example;
    //   const explanationLi = document.createElement('li');
    //   explanationLi.textContent = value.explanation;
    //   ul.appendChild(syntaxLi);
    //   ul.appendChild(exampleLi);
    //   ul.appendChild(explanationLi);
    //   return `${value.explanation}`;
    // },
  })),
];

function myCompletions(context) {
  let before = context.matchBefore(/\w+/);
  // If completion wasn't explicitly started and there
  // is no word before the cursor, don't open completions.
  if (!context.explicit && !before) return null;
  return {
    from: before ? before.from : context.pos,
    options: completions,
    validFor: /^\w*$/,
  };
}

function findAstNodeTypeForToken(token: Token, astNode: Block) {
  const tokenStart = token.offset;
  const tokenEnd = token.offset + token.value.length - 1;

  function traverse(
    node: Block,
    parent: Block | null = null
  ): { node: Block | null; parent: Block | null } {
    const nodeStart = node.start?.char;
    const nodeEnd = node.end?.char;

    // Check if the token is within the current node's range
    if (tokenStart >= nodeStart && tokenEnd <= nodeEnd) {
      // If the node has children, check them recursively
      if (node.args && Array.isArray(node.args)) {
        for (const child of node.args) {
          const result = traverse(child, node);
          if (result.node) return result;
        }
      }
      // Return the current node and its parent
      return { node, parent };
    }
    // Return null if the token is not within the node's range
    return { node: null, parent: null };
  }

  return traverse(astNode);
}

interface AstNode {
  type: string;
  args?: any[];
  start?: any;
  end?: any;
}

export const CalcBlock: FC<CalcBlockProps> = ({ children, placeholder }) => {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [ast, setAst] = useState<Block>();

  return (
    <div css={calcBlockStyles}>
      <ReactCodeMirror
        id="realDiv"
        css={codeMirrorStyles}
        theme={deciCodeThemeLight}
        editable
        placeholder={placeholder}
        basicSetup={{
          lineNumbers: false,
          foldGutter: false,
          indentOnInput: true,
        }}
        value={children}
        onClick={console.log}
        onChange={async (value) => {
          const t = tokenize(value);
          setTokens(t);

          const r = parseBlockOrThrow(value);
          setAst(r);

          console.log('r', r);
          console.log('t', t);
        }}
        extensions={[deciLang(), autocompletion({ override: [myCompletions] })]}
      ></ReactCodeMirror>
      <pre
        id="overlay"
        css={syntaxHighlighter}
        onClick={(event) => {
          const overlay = document.getElementById('overlay');
          const realDiv = document.querySelector('[class="cm-content"]');

          if (!overlay || !realDiv) return;

          // Get the clicked position relative to the overlay
          const clickX = event.clientX - overlay.offsetLeft;
          const clickY = event.clientY - overlay.offsetTop;

          // Find the CodeMirror editor instance
          const editorView = (realDiv as any).cmView.view;

          // Convert click coordinates to editor position
          const pos = editorView.posAtCoords({
            x: clickX,
            y: clickY,
          });

          if (pos !== null) {
            // Set the cursor position
            editorView.dispatch({
              selection: { anchor: pos, head: pos },
            });

            // Focus the editor
            editorView.focus();
          }
        }}
      >
        {ast &&
          tokens.map((t) => {
            const foundNode = findAstNodeTypeForToken(t, ast);

            return (
              <span
                style={{
                  pointerEvents: 'all',
                }}
                key={`${t.type} ${t.line} ${t.offset} ${t.col}`}
                data-token-type={t.type}
                data-type={t && ast && foundNode?.node?.type}
                data-parent-type={t && ast && foundNode?.parent?.type}
              >
                {t.text}
              </span>
            );
          })}
      </pre>
    </div>
  );
};

const codeMirrorStyles = css({
  // position: 'relative',
  // zIndex: 1,
  '.cm-line': { color: 'transparent !important' },
  '.cm-tooltip-autocomplete': { zIndex: 99, whiteSpace: 'pre-wrap' },
  '.cm-completionInfo': { fontFamily: 'monospace', lineHeight: 1.4 },
});

const calcBlockStyles = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  padding: '16px',
  borderRadius: '8px',
});

const syntaxHighlighter = css({
  position: 'absolute',
  left: 0,
  top: 0,
  paddingTop: 20,
  paddingLeft: 22,
  zIndex: 1,
  pointerEvents: 'none',
  fontFamily: 'monospace',
  lineHeight: 1.4,
  '[data-token-type$="keyword"], [data-token-type="beginDate"], [data-token-type="endDate"]':
    {
      color: '#3266F5',
    },
  '[data-token-type="number"], [data-token-type="twoDots"], [data-token-type="string"], [data-token-type="true keyword"], [data-token-type="false keyword"]':
    {
      color: '#CC7014',
    },
  '[data-type="funcref"][data-token-type="identifier"], [data-type="argument-list"]':
    {
      color: '#3266F5',
    },
  '[data-type="colref"][data-token-type="identifier"], [data-type="ref"][data-token-type="identifier"], [data-type="property-access"]':
    {
      position: 'relative',
      zIndex: 1,
      color: '#000',
      cursor: 'pointer',
      '::before': {
        position: 'absolute',
        inset: '-1px -2px',
        content: '""',
        display: 'inline-block',
        background: '#00000020',
        padding: '0 4px',
        borderRadius: 8,
        zIndex: -1,
      },
      '&[data-parent-type="property-access"]:has(+ [data-type="property-access"])::before':
        {
          borderRadius: '8px 0 0 8px',
        },
    },
  '[data-type="colref"][data-token-type="identifier"]::before': {
    borderRadius: '0 8px 8px 0',
    left: 0,
  },
  '[data-type="property-access"]': {
    position: 'relative',
    zIndex: 0,
    '::before': {
      borderRadius: 0,
      inset: '-1px 2px',
    },
  },
  '[data-type$="def"]': {
    position: 'relative',
    zIndex: 1,
    color: '#0000ff',
    '::before': {
      position: 'absolute',
      inset: '-1px -2px',
      content: '""',
      display: 'inline-block',
      background: '#029cfd96',
      padding: '0 4px',
      borderRadius: 8,
      zIndex: -1,
    },
  },
  '[data-parent-type="argument-names"]': {
    '::before': {
      background: '#029cfd36',
    },
  },
  '[data-type="coldef"]': {
    color: '#0000ff',
    '::before': {
      position: 'absolute',
      inset: '-1px -2px',
      content: '""',
      display: 'inline-block',
      background: '#029cfd16',
      padding: '0 4px',
      borderRadius: 8,
      zIndex: -1,
    },
  },
});
