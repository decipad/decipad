import { it, expect, describe } from 'vitest';
import type { FC, PropsWithChildren } from 'react';
import { useEffect } from 'react';
import { applyCssVars, findParentWithStyle } from '@decipad/dom-test-utils';
import type {
  CodeLineElement,
  DeprecatedCodeBlockElement,
  MyValue,
} from '@decipad/editor-types';
import {
  DEPRECATED_ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
} from '@decipad/editor-types';
import { act, render } from '@testing-library/react';
import type { PlatePlugin } from '@udecode/plate-common';
import { Plate, PlateContent } from '@udecode/plate-common';
import { defaultComputerResults, parseBlock } from '@decipad/remote-computer';
import { getDefined, timeout } from '@decipad/utils';
import { AnnotationsProvider } from '@decipad/react-contexts';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { createCodeLinePlugin, createCodeVariableHighlightPlugin } from '..';
import { BrowserRouter } from 'react-router-dom';
import type { NotebookResults, Program } from '@decipad/computer-interfaces';
import { useComputer } from '@decipad/editor-hooks';
import { nanoid } from 'nanoid';

let cleanup: undefined | (() => void);
afterEach(() => cleanup?.());

type PlateWrapperProps = Pick<DeprecatedCodeBlockElement, 'children'>;
const PlateWrapper = ({ children }: PlateWrapperProps) => {
  const computer = useComputer();
  return (
    <DndProvider backend={HTML5Backend}>
      <BrowserRouter>
        ()
        <Plate<MyValue>
          initialValue={[
            {
              type: DEPRECATED_ELEMENT_CODE_BLOCK,
              children,
            } as never,
          ]}
          plugins={
            [
              createCodeLinePlugin(computer),
              createCodeVariableHighlightPlugin(),
            ] as PlatePlugin[]
          }
        >
          <PlateContent />
        </Plate>
      </BrowserRouter>
    </DndProvider>
  );
};

interface ComputerWrapperProps {
  id: string;
  injectResults?: Partial<NotebookResults>;
  initialProgram?: Program;
}

const ComputerWrapper =
  ({
    injectResults,
    initialProgram,
  }: ComputerWrapperProps): FC<PropsWithChildren> =>
  ({ children }) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const computer = useComputer();

    // eslint-disable-next-line react-hooks/rules-of-hooks
    useEffect(() => {
      if (injectResults) {
        computer.results.next({
          ...defaultComputerResults,
          ...injectResults,
        });
      }
      if (initialProgram) {
        computer.pushComputeDelta({ program: { upsert: initialProgram } });
      }
    }, [computer]);

    return <>{children}</>;
  };

describe.sequential('variable highlights', () => {
  it.skip('show bubbles in variable declarations', async () => {
    const children = [
      {
        type: ELEMENT_CODE_LINE,
        id: 'x1',
        children: [{ text: 'id = 42' }],
      } as CodeLineElement,
    ];

    const { getByText, getAllByText } = render(
      <AnnotationsProvider
        value={{
          annotations: [],
          setAnnotations: () => {},
          articleRef: { current: null },
          scenarioId: null,
          scenarios: [],
          expandedBlockId: null,
          handleExpandedBlockId: () => {},
          permission: 'WRITE',
        }}
      >
        <PlateWrapper children={children} />
      </AnnotationsProvider>,
      {
        wrapper: ComputerWrapper({
          id: nanoid(),
          initialProgram: [getIdentifiedBlock('x1', 'id = 42')],
        }),
      }
    );

    await act(() => timeout(1000));

    cleanup = await applyCssVars();

    const bubbleBackgroundColor = findParentWithStyle(
      getByText(/id/),
      'backgroundColor'
    )?.backgroundColor;
    const normalBackgroundColor = findParentWithStyle(
      getAllByText(/42/)[0],
      'backgroundColor'
    )?.backgroundColor;
    cleanup();

    expect(bubbleBackgroundColor).not.toEqual(normalBackgroundColor);
  });

  it('show bubbles in usages of defined variables', async () => {
    const children = [
      {
        type: ELEMENT_CODE_LINE,
        id: 'x1',
        children: [{ text: 'x=42' }],
      } as CodeLineElement,
      {
        type: ELEMENT_CODE_LINE,
        id: 'x2',
        children: [{ text: 'y=x' }],
      } as CodeLineElement,
    ];

    const { getAllByText } = render(
      <AnnotationsProvider
        value={{
          annotations: [],
          setAnnotations: () => {},
          articleRef: { current: null },
          scenarioId: null,
          scenarios: [],
          expandedBlockId: null,
          handleExpandedBlockId: () => {},
          permission: 'WRITE',
        }}
      >
        <PlateWrapper children={children} />
      </AnnotationsProvider>,
      {
        wrapper: ComputerWrapper({
          id: nanoid(),
          initialProgram: [
            getIdentifiedBlock('x1', 'x=42'),
            getIdentifiedBlock('x2', 'y=x'),
          ],
        }),
      }
    );

    await act(() => timeout(100));

    const [xDecl, xUsage] = getAllByText(/x/);

    cleanup = await applyCssVars();
    const xDBackgroundColor = findParentWithStyle(
      xDecl,
      'backgroundColor'
    )?.backgroundColor;
    const xUBackgroundColor = findParentWithStyle(
      xUsage,
      'backgroundColor'
    )?.backgroundColor;
    cleanup();
    expect(xDBackgroundColor).toEqual(xUBackgroundColor);
  });

  it.skip('highlights defined columns of a table', async () => {
    const children = [
      {
        type: ELEMENT_CODE_LINE,
        id: 'x1',
        children: [{ text: 'MyTable = { A = [1] }' }],
      } as CodeLineElement,
      {
        type: ELEMENT_CODE_LINE,
        id: 'x2',
        children: [{ text: 'MyTable.A' }],
      } as CodeLineElement,
      {
        type: ELEMENT_CODE_LINE,
        id: 'x2',
        children: [{ text: 'MyTable.B' }],
      } as CodeLineElement,
    ];

    const { getByText, getAllByText } = render(
      <AnnotationsProvider
        value={{
          annotations: [],
          setAnnotations: () => {},
          articleRef: { current: null },
          scenarioId: null,
          scenarios: [],
          expandedBlockId: null,
          handleExpandedBlockId: () => {},
          permission: 'WRITE',
        }}
      >
        <PlateWrapper children={children} />
      </AnnotationsProvider>,
      {
        wrapper: ComputerWrapper({
          id: nanoid(),
          initialProgram: [
            getIdentifiedBlock('x1', 'MyTable = { A = [1] }'),
            getIdentifiedBlock('x2', 'MyTable.A'),
          ],
        }),
      }
    );

    await act(() => timeout(100));

    cleanup = await applyCssVars();
    const [tableDecl, tableUsage, notTableUsage] = getAllByText(/MyTable/).map(
      (t) => findParentWithStyle(t, 'backgroundColor')
    );
    const colDecl = findParentWithStyle(getByText(/\.A/), 'backgroundColor');
    const colUse = findParentWithStyle(getAllByText(/A/)[0], 'backgroundColor');
    const notCol = findParentWithStyle(getByText(/\.B/), 'backgroundColor');
    cleanup();

    expect(tableDecl!.backgroundColor).toEqual(tableUsage!.backgroundColor);
    expect(tableDecl?.backgroundColor).not.toEqual(
      notTableUsage?.backgroundColor
    );

    expect(tableDecl!.backgroundColor).toEqual(colDecl!.backgroundColor);
    expect(tableDecl!.backgroundColor).not.toEqual(colUse!.backgroundColor);

    expect(tableDecl?.backgroundColor).not.toEqual(notCol?.backgroundColor);
  });

  it.skip('highlights column access inside table', async () => {
    const children = [
      {
        type: ELEMENT_CODE_LINE,
        id: 'x1',
        children: [{ text: 'x = {\n  A = 1\n  B = A, C = t.A\n}' }],
      } as CodeLineElement,
    ];

    const { getAllByText } = render(
      <AnnotationsProvider
        value={{
          annotations: [],
          setAnnotations: () => {},
          articleRef: { current: null },
          scenarioId: null,
          scenarios: [],
          expandedBlockId: null,
          handleExpandedBlockId: () => {},
          permission: 'WRITE',
        }}
      >
        <PlateWrapper children={children} />
      </AnnotationsProvider>,
      {
        wrapper: ComputerWrapper({
          id: nanoid(),
          initialProgram: [
            getIdentifiedBlock('defining t for test purposes', 't = {A = 1}'),
            getIdentifiedBlock('x1', 'x = {\n  A = 1\n  B = A\n  C = t.A\n}'),
          ],
        }),
      }
    );

    await act(() => timeout(1000));

    // first element resolves to <Add /> icon
    const [_, colDecl, colUsage1, colUsage2] = getAllByText(/A/);
    cleanup = await applyCssVars();
    expect(
      findParentWithStyle(colDecl, 'backgroundColor')!.backgroundColor
    ).not.toEqual(
      findParentWithStyle(colUsage1, 'backgroundColor')!.backgroundColor
    );
    expect(
      findParentWithStyle(colUsage1, 'backgroundColor')!.backgroundColor
    ).toEqual(
      findParentWithStyle(colUsage2, 'backgroundColor')!.backgroundColor
    );
  });

  it.skip('highlights column access with spaces', async () => {
    const children = [
      {
        type: ELEMENT_CODE_LINE,
        id: 'x1',
        children: [{ text: 'x = {\n  A = 1\n  B = x . A\n}' }],
      } as CodeLineElement,
    ];

    const { getAllByText } = render(
      <AnnotationsProvider
        value={{
          annotations: [],
          setAnnotations: () => {},
          articleRef: { current: null },
          scenarioId: null,
          scenarios: [],
          expandedBlockId: null,
          handleExpandedBlockId: () => {},
          permission: 'WRITE',
        }}
      >
        <PlateWrapper children={children} />
      </AnnotationsProvider>,
      {
        wrapper: ComputerWrapper({
          id: nanoid(),
          initialProgram: [
            getIdentifiedBlock('x1', 'x = {\n  A = 1\n  B = x . A\n}'),
          ],
        }),
      }
    );

    await act(() => timeout(100));

    const [colDecl, colUsage] = getAllByText(/A/);
    const [tableDecl, tableUsage] = getAllByText(/x/);
    cleanup = await applyCssVars();
    expect(
      findParentWithStyle(colDecl, 'backgroundColor')!.backgroundColor
    ).not.toEqual(
      findParentWithStyle(colUsage, 'backgroundColor')!.backgroundColor
    );
    expect(
      findParentWithStyle(tableDecl, 'backgroundColor')!.backgroundColor
    ).toEqual(
      findParentWithStyle(tableUsage, 'backgroundColor')!.backgroundColor
    );
  });

  it.skip('does not mistake a table column access for another declared variable', async () => {
    const children = [
      {
        type: ELEMENT_CODE_LINE,
        id: 'x1',
        children: [{ text: 'x = { A = [1] }' }],
      } as CodeLineElement,
      {
        type: ELEMENT_CODE_LINE,
        id: 'x2',
        children: [{ text: 'B = 2' }],
      } as CodeLineElement,
      {
        type: ELEMENT_CODE_LINE,
        id: 'x3',
        children: [{ text: 'x.B' }],
      } as CodeLineElement,
    ];

    const { getAllByText } = render(<PlateWrapper children={children} />, {
      wrapper: ComputerWrapper({
        id: nanoid(),
        initialProgram: [
          getIdentifiedBlock('x1', 'x = { A = [1]}'),
          getIdentifiedBlock('x2', 'B = 2'),
          getIdentifiedBlock('x3', 'x.B'),
        ],
      }),
    });

    await act(() => timeout(100));

    const [bVar, bColumn] = getAllByText(/B/);
    cleanup = await applyCssVars();
    expect(
      findParentWithStyle(bVar, 'backgroundColor')?.backgroundColor
    ).not.toEqual(
      findParentWithStyle(bColumn, 'backgroundColor')?.backgroundColor
    );
  });

  it('show bubbles for external variables in function declarations', async () => {
    const children = [
      {
        type: ELEMENT_CODE_LINE,
        id: 'x1',
        children: [{ text: 'X=3' }],
      } as CodeLineElement,
      {
        type: ELEMENT_CODE_LINE,
        id: 'x2',
        children: [{ text: 'F(A) = A+X' }],
      } as CodeLineElement,
    ];

    const { getAllByText } = render(
      <AnnotationsProvider
        value={{
          annotations: [],
          setAnnotations: () => {},
          articleRef: { current: null },
          scenarioId: null,
          scenarios: [],
          expandedBlockId: null,
          handleExpandedBlockId: () => {},
          permission: 'WRITE',
        }}
      >
        <PlateWrapper children={children} />
      </AnnotationsProvider>,
      {
        wrapper: ComputerWrapper({
          id: nanoid(),
          initialProgram: [
            getIdentifiedBlock('x1', 'X=3'),
            getIdentifiedBlock('x2', 'F(A) = A+X'),
          ],
        }),
      }
    );

    await act(() => timeout(100));

    const [xDecl, xUsage] = getAllByText(/X/);
    cleanup = await applyCssVars();
    expect(
      findParentWithStyle(xDecl, 'backgroundColor')!.backgroundColor
    ).toEqual(findParentWithStyle(xUsage, 'backgroundColor')!.backgroundColor);
  });
});

const getIdentifiedBlock = (id: string, source: string) =>
  ({
    type: 'identified-block',
    id,
    source,
    block: getDefined(parseBlock(source, id).solution),
  } as const);
