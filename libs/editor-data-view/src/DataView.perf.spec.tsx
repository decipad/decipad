import { FC, PropsWithChildren } from 'react';
import { render } from '@testing-library/react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Computer } from '@decipad/computer';
import { ComputerContextProvider } from '@decipad/react-contexts';
import {
  createPlateEditor,
  ELEMENT_H1,
  Plate,
  PlateEditor,
} from '@udecode/plate';
import {
  ELEMENT_DATA_VIEW,
  MyEditor,
  ELEMENT_DATA_VIEW_CAPTION,
  ELEMENT_DATA_VIEW_NAME,
  ELEMENT_DATA_VIEW_TR,
  ELEMENT_DATA_VIEW_TH,
} from '@decipad/editor-types';
import { createDataViewPlugin } from './plugins';

const createEditor = (): MyEditor => {
  const editor = createPlateEditor({ plugins: [createDataViewPlugin()] });
  editor.children = [
    {
      type: ELEMENT_H1,
      id: 'title',
      children: [{ text: 'Title' }],
    },
    {
      type: ELEMENT_DATA_VIEW,
      id: 'data-view',
      varName: 'varName',
      children: [
        {
          id: 'caption',
          type: ELEMENT_DATA_VIEW_CAPTION,
          children: [
            {
              id: 'name',
              type: ELEMENT_DATA_VIEW_NAME,
              children: [{ text: 'Data view name' }],
            },
          ],
        },
        {
          type: ELEMENT_DATA_VIEW_TR,
          id: 'data-view-tr',
          children: [
            {
              id: 'th1',
              type: ELEMENT_DATA_VIEW_TH,
              cellType: {
                kind: 'string',
              },
              name: 'col1',
              children: [{ text: '' }],
            },
          ],
        },
      ],
    },
  ];
  return editor;
};

const WithProviders: FC<
  PropsWithChildren<{ computer: Computer; editor: MyEditor }>
> = ({ computer, editor, children }) => {
  return (
    <DndProvider backend={HTML5Backend}>
      <ComputerContextProvider computer={computer}>
        <Plate editor={editor as PlateEditor}>{children}</Plate>
      </ComputerContextProvider>
    </DndProvider>
  );
};

describe('useDataView hook performance', () => {
  it('works on a large data set', () => {
    const computer = new Computer();
    const editor = createEditor();
    const result = render(
      <WithProviders computer={computer} editor={editor}></WithProviders>
    );
    expect(result).toMatchInlineSnapshot(`
      Object {
        "asFragment": [Function],
        "baseElement": <body>
          <div>
            <div
              aria-multiline="true"
              autocapitalize="false"
              autocorrect="false"
              contenteditable="true"
              data-slate-editor="true"
              data-slate-editor-id="0"
              data-slate-node="value"
              role="textbox"
              spellcheck="false"
              zindex="-1"
            >
              <div
                data-slate-node="element"
                style="position: relative;"
              >
                <span
                  data-slate-node="text"
                >
                  <span
                    data-slate-leaf="true"
                  >
                    <span
                      data-slate-string="true"
                    >
                      Title
                    </span>
                  </span>
                </span>
              </div>
              <div
                class="css-1h7004q--EditorBlock--spacingStyles--EditorBlock--EditorBlock"
                data-slate-node="element"
                data-type="editorTable"
              >
                <div
                  class="css-1680ykp--DraggableBlock--DraggableBlock"
                >
                  <div
                    class="css-1q1xosd--DraggableBlock--DraggableBlock"
                    contenteditable="false"
                    draggable="true"
                  >
                    <div
                      class="css-1mt10ss--BlockDragHandle--gridStyles--editor-layout--hideOnPrint--BlockDragHandle--BlockDragHandle"
                    >
                      <button
                        class="css-1bysve7--BlockDragHandle--handleButtonStyle--BlockDragHandle--plusStyle"
                        data-state="closed"
                      >
                        <svg
                          fill="none"
                          viewBox="0 0 20 20"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <title>
                            Plus
                          </title>
                          <path
                            d="M10 6.5V14.5"
                            stroke="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                            stroke-linecap="round"
                            stroke-width="1.5"
                          />
                          <path
                            d="M6 10.5H14"
                            stroke="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="1.5"
                          />
                        </svg>
                      </button>
                      <div
                        class="css-5xpu46--BlockDragHandle--handleButtonStyle--BlockDragHandle--handleStyle--BlockDragHandle--menuButton--BlockDragHandle--menuButton"
                        data-state="closed"
                        data-testid="drag-handle"
                      >
                        <svg
                          fill="none"
                          viewBox="0 0 9 9"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <title>
                            Drag Handle
                          </title>
                          <path
                            clip-rule="evenodd"
                            d="m 3.2625626,1.4947961 c 0.4881583,0.4881582 0.4881583,1.2796088 0,1.767767 -0.4881582,0.4881583 -1.2796087,0.4881583 -1.7677669,0 -0.4881555,-0.4881554 -0.4881583,-1.2796088 0,-1.767767 0.4881582,-0.4881582 1.2796115,-0.4881554 1.7677669,0 z m 4.2426407,4.2426408 c 0.4881583,0.4881582 0.4881583,1.2796087 0,1.7677669 -0.4881582,0.4881583 -1.2796087,0.4881583 -1.7677669,0 -0.4881583,-0.4881582 -0.4881583,-1.2796087 0,-1.7677669 0.4881582,-0.4881583 1.2796087,-0.4881583 1.7677669,0 z m 0,-2.4748738 c 0.4881583,-0.4881582 0.4881583,-1.2796088 0,-1.767767 -0.4881582,-0.4881582 -1.2796087,-0.4881582 -1.7677669,0 -0.4881583,0.4881582 -0.4881583,1.2796088 0,1.767767 0.4881582,0.4881583 1.2796087,0.4881583 1.7677669,0 z M 3.2625626,5.7374369 c 0.4881583,0.4881582 0.4881583,1.2796087 0,1.7677669 -0.4881554,0.4881554 -1.2796087,0.4881583 -1.7677669,0 -0.4881583,-0.4881582 -0.4881555,-1.2796115 0,-1.7677669 0.4881582,-0.4881583 1.2796087,-0.4881583 1.7677669,0 z"
                            fill="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                            fill-rule="evenodd"
                            id="path4"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                  <div
                    class="css-sth0gx--DraggableBlock--DraggableBlock"
                  >
                    <div
                      class="css-a6xzmh--NewElementLine--parentWrapper--NewElementLine--NewElementLine"
                      contenteditable="false"
                    >
                      <div
                        class="css-owouh--NewElementLine--addElementLineWrapper--NewElementLine--NewElementLine"
                      >
                        <span
                          class="css-zuh039--NewElementLine--addElementLine"
                        />
                      </div>
                    </div>
                    <div
                      class="slate-selectable"
                      data-key="data-view"
                    >
                      <div
                        aria-roledescription="data view"
                        class="css-1fqirif--DataView--dataViewWrapperStyles"
                      >
                        <div
                          class="css-pf7qfl--DataView--dataViewControlsStyles"
                        >
                          <div
                            class="css-14b6bd4--DataView--tableCaptionWrapperStyles"
                          >
                            <div
                              data-slate-node="element"
                            >
                              <div
                                class="css-p9fden--EditableTableCaption--tableCaptionSlimStyles"
                              >
                                <div
                                  class="css-1ansf45--EditableTableCaption--tableCaptionInnerStyles--EditableTableCaption--tableCaptionSlimStyles--EditableTableCaption--EditableTableCaption"
                                >
                                  <div
                                    class="css-5xyiwl--EditableTableCaption--tableTitleWrapperStyles"
                                  >
                                    <div
                                      class="css-we8lh9--EditableTableCaption--tableIconSizeStyles"
                                      contenteditable="false"
                                    >
                                      <button
                                        aria-controls="radix-:r0:"
                                        aria-expanded="false"
                                        aria-haspopup="dialog"
                                        data-state="closed"
                                        type="button"
                                      >
                                        <svg
                                          class="css-0"
                                          fill="none"
                                          viewBox="0 0 24 24"
                                          xmlns="http://www.w3.org/2000/svg"
                                        >
                                          <title>
                                            Table
                                          </title>
                                          <rect
                                            fill="var(--deci-iconBackgroundColor, #ecf0f6)"
                                            height="14"
                                            rx="2.4"
                                            width="14"
                                            x="5"
                                            y="5"
                                          />
                                          <rect
                                            fill="var(--deci-backgroundColor, #ffffff)"
                                            height="7"
                                            rx="2.4"
                                            width="7"
                                            x="12"
                                            y="12"
                                          />
                                          <path
                                            clip-rule="evenodd"
                                            d="M7.58623 4.07617H7.61141H16.3886H16.4138C16.9043 4.07616 17.3094 4.07615 17.6392 4.10311C17.9818 4.1311 18.2968 4.19118 18.5926 4.34191C19.0513 4.57565 19.4243 4.94864 19.658 5.4074C19.8088 5.70322 19.8688 6.01816 19.8969 6.36078C19.9237 6.69063 19.9238 7.09558 19.9238 7.58622V7.61141V16.3886V16.4138C19.9238 16.9043 19.9237 17.3094 19.8969 17.6392C19.8688 17.9818 19.8088 18.2968 19.658 18.5926C19.4243 19.0513 19.0513 19.4243 18.5926 19.658C18.2968 19.8088 17.9818 19.8688 17.6392 19.8969C17.3094 19.9237 16.9043 19.9238 16.4138 19.9238H16.3886H7.61141H7.58622C7.09558 19.9238 6.69063 19.9237 6.36078 19.8969C6.01816 19.8688 5.70322 19.8088 5.4074 19.658C4.94864 19.4243 4.57565 19.0513 4.34191 18.5926C4.19118 18.2968 4.1311 17.9818 4.10311 17.6392C4.07615 17.3094 4.07616 16.9043 4.07617 16.4138V16.3886V7.61141V7.58623V7.58622C4.07616 7.09558 4.07615 6.69063 4.10311 6.36078C4.1311 6.01816 4.19118 5.70322 4.34191 5.4074C4.57565 4.94864 4.94864 4.57565 5.4074 4.34191C5.70322 4.19118 6.01816 4.1311 6.36078 4.10311C6.69065 4.07615 7.09559 4.07616 7.58623 4.07617ZM6.46004 5.3181C6.19281 5.33994 6.05616 5.37951 5.96082 5.42808C5.73145 5.54496 5.54496 5.73145 5.42808 5.96082C5.37951 6.05616 5.33994 6.19281 5.3181 6.46004C5.29569 6.73438 5.29521 7.0893 5.29521 7.61141V11.3905H11.3905V5.29521H7.61141C7.0893 5.29521 6.73438 5.29569 6.46004 5.3181ZM11.3905 12.6095H5.29521V16.3886C5.29521 16.9107 5.29569 17.2656 5.3181 17.54C5.33994 17.8072 5.37951 17.9439 5.42808 18.0392C5.54496 18.2686 5.73145 18.4549 5.96082 18.5719C6.05616 18.6205 6.19281 18.66 6.46004 18.6818C6.73438 18.7042 7.0893 18.7048 7.61141 18.7048H11.3905V12.6095ZM12.6095 12.6095H18.7048V16.3886C18.7048 16.9107 18.7042 17.2656 18.6818 17.54C18.66 17.8072 18.6205 17.9439 18.5719 18.0392C18.4549 18.2686 18.2686 18.4549 18.0392 18.5719C17.9439 18.6205 17.8072 18.66 17.54 18.6818C17.2656 18.7042 16.9107 18.7048 16.3886 18.7048H12.6095V12.6095ZM18.7048 11.3905H12.6095V5.29521H16.3886C16.9107 5.29521 17.2656 5.29569 17.54 5.3181C17.8072 5.33994 17.9439 5.37951 18.0392 5.42808C18.2686 5.54496 18.4549 5.73145 18.5719 5.96082C18.6205 6.05616 18.66 6.19281 18.6818 6.46004C18.7042 6.73438 18.7048 7.0893 18.7048 7.61141V11.3905Z"
                                            fill="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                                            fill-rule="evenodd"
                                          />
                                        </svg>
                                      </button>
                                    </div>
                                    <div
                                      aria-placeholder=""
                                      aria-roledescription="table name"
                                      class="css-ke1emx--EditableTableCaption--editableTableCaptionStyles--EditableTableCaption--placeholderStyles--EditableTableCaption--EditableTableCaption"
                                      spellcheck="false"
                                    >
                                      <div
                                        data-slate-node="element"
                                        style="position: relative;"
                                      >
                                        <span
                                          data-slate-node="text"
                                        >
                                          <span
                                            data-slate-leaf="true"
                                          >
                                            <span
                                              data-slate-string="true"
                                            >
                                              Data view name
                                            </span>
                                          </span>
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                  <div
                                    class="css-15zfuun--EditableTableCaption--EditableTableCaption"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            contenteditable="false"
                          >
                            <div
                              class="css-1aur6ms--Label--labelContainerStyles"
                            >
                              <label
                                class="css-2zh258--Label--baseLabelStyles"
                                for="label--ama2V5YkobhqateKDzlI"
                              >
                                <span
                                  class="css-1boyfbc--VariableNameSelector--selectFontStyles"
                                >
                                  Source
                                  :
                                </span>
                              </label>
                              <div
                                class="css-18s8m3c--Label--hoveredBubbleStyles--Label--bubbleStyles--Label--Label"
                              >
                                <select
                                  class="css-1ctiscq--VariableNameSelector--selectFontStyles--VariableNameSelector--hoveredStyles--VariableNameSelector--selectStyles--VariableNameSelector--SelectInput"
                                  id="label--ama2V5YkobhqateKDzlI"
                                >
                                  <option
                                    value=""
                                  >
                                    Choose...
                                  </option>
                                </select>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div
                          class="css-1473a4r--DataView--dataViewTableWrapperStyles"
                          contenteditable="false"
                        >
                          <div
                            class="css-ji54qu--DataView--dataViewTableOverflowStyles"
                            contenteditable="false"
                          />
                          <div
                            class="css-mgkr51--DataView--tableScroll"
                          >
                            <table
                              class="css-p08iya--DataView--dataViewTableStyles"
                              contenteditable="false"
                            >
                              <thead>
                                <tr
                                  contenteditable="false"
                                  data-slate-node="element"
                                />
                              </thead>
                              <tbody
                                aria-roledescription="data view data"
                              />
                            </table>
                            <div
                              contenteditable="false"
                            >
                              <div
                                class="css-1s5nwet--DataViewMenu--DataViewMenu"
                              >
                                <button
                                  aria-roledescription="Add column"
                                  class="css-zypk0e--DataViewMenu--menuButtonStyles"
                                >
                                  <svg
                                    fill="none"
                                    stroke="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                                    viewBox="0 0 16 16"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <title>
                                      Add
                                    </title>
                                    <path
                                      d="M8 4V12"
                                      stroke="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                                      stroke-linecap="round"
                                      stroke-width="1.2"
                                    />
                                    <path
                                      d="M4 8H12"
                                      stroke="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                                      stroke-linecap="round"
                                      stroke-linejoin="round"
                                      stroke-width="1.2"
                                    />
                                  </svg>
                                </button>
                                <div
                                  class="css-vn2sf6--DataViewMenu--dataViewMenuWrapperStyles"
                                >
                                  <div
                                    aria-expanded="false"
                                    aria-haspopup="menu"
                                    data-state="closed"
                                    id="radix-:r1:"
                                    type="button"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </body>,
        "container": <div>
          <div
            aria-multiline="true"
            autocapitalize="false"
            autocorrect="false"
            contenteditable="true"
            data-slate-editor="true"
            data-slate-editor-id="0"
            data-slate-node="value"
            role="textbox"
            spellcheck="false"
            zindex="-1"
          >
            <div
              data-slate-node="element"
              style="position: relative;"
            >
              <span
                data-slate-node="text"
              >
                <span
                  data-slate-leaf="true"
                >
                  <span
                    data-slate-string="true"
                  >
                    Title
                  </span>
                </span>
              </span>
            </div>
            <div
              class="css-1h7004q--EditorBlock--spacingStyles--EditorBlock--EditorBlock"
              data-slate-node="element"
              data-type="editorTable"
            >
              <div
                class="css-1680ykp--DraggableBlock--DraggableBlock"
              >
                <div
                  class="css-1q1xosd--DraggableBlock--DraggableBlock"
                  contenteditable="false"
                  draggable="true"
                >
                  <div
                    class="css-1mt10ss--BlockDragHandle--gridStyles--editor-layout--hideOnPrint--BlockDragHandle--BlockDragHandle"
                  >
                    <button
                      class="css-1bysve7--BlockDragHandle--handleButtonStyle--BlockDragHandle--plusStyle"
                      data-state="closed"
                    >
                      <svg
                        fill="none"
                        viewBox="0 0 20 20"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <title>
                          Plus
                        </title>
                        <path
                          d="M10 6.5V14.5"
                          stroke="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                          stroke-linecap="round"
                          stroke-width="1.5"
                        />
                        <path
                          d="M6 10.5H14"
                          stroke="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="1.5"
                        />
                      </svg>
                    </button>
                    <div
                      class="css-5xpu46--BlockDragHandle--handleButtonStyle--BlockDragHandle--handleStyle--BlockDragHandle--menuButton--BlockDragHandle--menuButton"
                      data-state="closed"
                      data-testid="drag-handle"
                    >
                      <svg
                        fill="none"
                        viewBox="0 0 9 9"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <title>
                          Drag Handle
                        </title>
                        <path
                          clip-rule="evenodd"
                          d="m 3.2625626,1.4947961 c 0.4881583,0.4881582 0.4881583,1.2796088 0,1.767767 -0.4881582,0.4881583 -1.2796087,0.4881583 -1.7677669,0 -0.4881555,-0.4881554 -0.4881583,-1.2796088 0,-1.767767 0.4881582,-0.4881582 1.2796115,-0.4881554 1.7677669,0 z m 4.2426407,4.2426408 c 0.4881583,0.4881582 0.4881583,1.2796087 0,1.7677669 -0.4881582,0.4881583 -1.2796087,0.4881583 -1.7677669,0 -0.4881583,-0.4881582 -0.4881583,-1.2796087 0,-1.7677669 0.4881582,-0.4881583 1.2796087,-0.4881583 1.7677669,0 z m 0,-2.4748738 c 0.4881583,-0.4881582 0.4881583,-1.2796088 0,-1.767767 -0.4881582,-0.4881582 -1.2796087,-0.4881582 -1.7677669,0 -0.4881583,0.4881582 -0.4881583,1.2796088 0,1.767767 0.4881582,0.4881583 1.2796087,0.4881583 1.7677669,0 z M 3.2625626,5.7374369 c 0.4881583,0.4881582 0.4881583,1.2796087 0,1.7677669 -0.4881554,0.4881554 -1.2796087,0.4881583 -1.7677669,0 -0.4881583,-0.4881582 -0.4881555,-1.2796115 0,-1.7677669 0.4881582,-0.4881583 1.2796087,-0.4881583 1.7677669,0 z"
                          fill="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                          fill-rule="evenodd"
                          id="path4"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
                <div
                  class="css-sth0gx--DraggableBlock--DraggableBlock"
                >
                  <div
                    class="css-a6xzmh--NewElementLine--parentWrapper--NewElementLine--NewElementLine"
                    contenteditable="false"
                  >
                    <div
                      class="css-owouh--NewElementLine--addElementLineWrapper--NewElementLine--NewElementLine"
                    >
                      <span
                        class="css-zuh039--NewElementLine--addElementLine"
                      />
                    </div>
                  </div>
                  <div
                    class="slate-selectable"
                    data-key="data-view"
                  >
                    <div
                      aria-roledescription="data view"
                      class="css-1fqirif--DataView--dataViewWrapperStyles"
                    >
                      <div
                        class="css-pf7qfl--DataView--dataViewControlsStyles"
                      >
                        <div
                          class="css-14b6bd4--DataView--tableCaptionWrapperStyles"
                        >
                          <div
                            data-slate-node="element"
                          >
                            <div
                              class="css-p9fden--EditableTableCaption--tableCaptionSlimStyles"
                            >
                              <div
                                class="css-1ansf45--EditableTableCaption--tableCaptionInnerStyles--EditableTableCaption--tableCaptionSlimStyles--EditableTableCaption--EditableTableCaption"
                              >
                                <div
                                  class="css-5xyiwl--EditableTableCaption--tableTitleWrapperStyles"
                                >
                                  <div
                                    class="css-we8lh9--EditableTableCaption--tableIconSizeStyles"
                                    contenteditable="false"
                                  >
                                    <button
                                      aria-controls="radix-:r0:"
                                      aria-expanded="false"
                                      aria-haspopup="dialog"
                                      data-state="closed"
                                      type="button"
                                    >
                                      <svg
                                        class="css-0"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        xmlns="http://www.w3.org/2000/svg"
                                      >
                                        <title>
                                          Table
                                        </title>
                                        <rect
                                          fill="var(--deci-iconBackgroundColor, #ecf0f6)"
                                          height="14"
                                          rx="2.4"
                                          width="14"
                                          x="5"
                                          y="5"
                                        />
                                        <rect
                                          fill="var(--deci-backgroundColor, #ffffff)"
                                          height="7"
                                          rx="2.4"
                                          width="7"
                                          x="12"
                                          y="12"
                                        />
                                        <path
                                          clip-rule="evenodd"
                                          d="M7.58623 4.07617H7.61141H16.3886H16.4138C16.9043 4.07616 17.3094 4.07615 17.6392 4.10311C17.9818 4.1311 18.2968 4.19118 18.5926 4.34191C19.0513 4.57565 19.4243 4.94864 19.658 5.4074C19.8088 5.70322 19.8688 6.01816 19.8969 6.36078C19.9237 6.69063 19.9238 7.09558 19.9238 7.58622V7.61141V16.3886V16.4138C19.9238 16.9043 19.9237 17.3094 19.8969 17.6392C19.8688 17.9818 19.8088 18.2968 19.658 18.5926C19.4243 19.0513 19.0513 19.4243 18.5926 19.658C18.2968 19.8088 17.9818 19.8688 17.6392 19.8969C17.3094 19.9237 16.9043 19.9238 16.4138 19.9238H16.3886H7.61141H7.58622C7.09558 19.9238 6.69063 19.9237 6.36078 19.8969C6.01816 19.8688 5.70322 19.8088 5.4074 19.658C4.94864 19.4243 4.57565 19.0513 4.34191 18.5926C4.19118 18.2968 4.1311 17.9818 4.10311 17.6392C4.07615 17.3094 4.07616 16.9043 4.07617 16.4138V16.3886V7.61141V7.58623V7.58622C4.07616 7.09558 4.07615 6.69063 4.10311 6.36078C4.1311 6.01816 4.19118 5.70322 4.34191 5.4074C4.57565 4.94864 4.94864 4.57565 5.4074 4.34191C5.70322 4.19118 6.01816 4.1311 6.36078 4.10311C6.69065 4.07615 7.09559 4.07616 7.58623 4.07617ZM6.46004 5.3181C6.19281 5.33994 6.05616 5.37951 5.96082 5.42808C5.73145 5.54496 5.54496 5.73145 5.42808 5.96082C5.37951 6.05616 5.33994 6.19281 5.3181 6.46004C5.29569 6.73438 5.29521 7.0893 5.29521 7.61141V11.3905H11.3905V5.29521H7.61141C7.0893 5.29521 6.73438 5.29569 6.46004 5.3181ZM11.3905 12.6095H5.29521V16.3886C5.29521 16.9107 5.29569 17.2656 5.3181 17.54C5.33994 17.8072 5.37951 17.9439 5.42808 18.0392C5.54496 18.2686 5.73145 18.4549 5.96082 18.5719C6.05616 18.6205 6.19281 18.66 6.46004 18.6818C6.73438 18.7042 7.0893 18.7048 7.61141 18.7048H11.3905V12.6095ZM12.6095 12.6095H18.7048V16.3886C18.7048 16.9107 18.7042 17.2656 18.6818 17.54C18.66 17.8072 18.6205 17.9439 18.5719 18.0392C18.4549 18.2686 18.2686 18.4549 18.0392 18.5719C17.9439 18.6205 17.8072 18.66 17.54 18.6818C17.2656 18.7042 16.9107 18.7048 16.3886 18.7048H12.6095V12.6095ZM18.7048 11.3905H12.6095V5.29521H16.3886C16.9107 5.29521 17.2656 5.29569 17.54 5.3181C17.8072 5.33994 17.9439 5.37951 18.0392 5.42808C18.2686 5.54496 18.4549 5.73145 18.5719 5.96082C18.6205 6.05616 18.66 6.19281 18.6818 6.46004C18.7042 6.73438 18.7048 7.0893 18.7048 7.61141V11.3905Z"
                                          fill="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                                          fill-rule="evenodd"
                                        />
                                      </svg>
                                    </button>
                                  </div>
                                  <div
                                    aria-placeholder=""
                                    aria-roledescription="table name"
                                    class="css-ke1emx--EditableTableCaption--editableTableCaptionStyles--EditableTableCaption--placeholderStyles--EditableTableCaption--EditableTableCaption"
                                    spellcheck="false"
                                  >
                                    <div
                                      data-slate-node="element"
                                      style="position: relative;"
                                    >
                                      <span
                                        data-slate-node="text"
                                      >
                                        <span
                                          data-slate-leaf="true"
                                        >
                                          <span
                                            data-slate-string="true"
                                          >
                                            Data view name
                                          </span>
                                        </span>
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div
                                  class="css-15zfuun--EditableTableCaption--EditableTableCaption"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                        <div
                          contenteditable="false"
                        >
                          <div
                            class="css-1aur6ms--Label--labelContainerStyles"
                          >
                            <label
                              class="css-2zh258--Label--baseLabelStyles"
                              for="label--ama2V5YkobhqateKDzlI"
                            >
                              <span
                                class="css-1boyfbc--VariableNameSelector--selectFontStyles"
                              >
                                Source
                                :
                              </span>
                            </label>
                            <div
                              class="css-18s8m3c--Label--hoveredBubbleStyles--Label--bubbleStyles--Label--Label"
                            >
                              <select
                                class="css-1ctiscq--VariableNameSelector--selectFontStyles--VariableNameSelector--hoveredStyles--VariableNameSelector--selectStyles--VariableNameSelector--SelectInput"
                                id="label--ama2V5YkobhqateKDzlI"
                              >
                                <option
                                  value=""
                                >
                                  Choose...
                                </option>
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div
                        class="css-1473a4r--DataView--dataViewTableWrapperStyles"
                        contenteditable="false"
                      >
                        <div
                          class="css-ji54qu--DataView--dataViewTableOverflowStyles"
                          contenteditable="false"
                        />
                        <div
                          class="css-mgkr51--DataView--tableScroll"
                        >
                          <table
                            class="css-p08iya--DataView--dataViewTableStyles"
                            contenteditable="false"
                          >
                            <thead>
                              <tr
                                contenteditable="false"
                                data-slate-node="element"
                              />
                            </thead>
                            <tbody
                              aria-roledescription="data view data"
                            />
                          </table>
                          <div
                            contenteditable="false"
                          >
                            <div
                              class="css-1s5nwet--DataViewMenu--DataViewMenu"
                            >
                              <button
                                aria-roledescription="Add column"
                                class="css-zypk0e--DataViewMenu--menuButtonStyles"
                              >
                                <svg
                                  fill="none"
                                  stroke="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                                  viewBox="0 0 16 16"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <title>
                                    Add
                                  </title>
                                  <path
                                    d="M8 4V12"
                                    stroke="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                                    stroke-linecap="round"
                                    stroke-width="1.2"
                                  />
                                  <path
                                    d="M4 8H12"
                                    stroke="var(--deci-currentTextColor, var(--deci-normalTextColor, #4d5664))"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    stroke-width="1.2"
                                  />
                                </svg>
                              </button>
                              <div
                                class="css-vn2sf6--DataViewMenu--dataViewMenuWrapperStyles"
                              >
                                <div
                                  aria-expanded="false"
                                  aria-haspopup="menu"
                                  data-state="closed"
                                  id="radix-:r1:"
                                  type="button"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>,
        "debug": [Function],
        "findAllByAltText": [Function],
        "findAllByDisplayValue": [Function],
        "findAllByLabelText": [Function],
        "findAllByPlaceholderText": [Function],
        "findAllByRole": [Function],
        "findAllByTestId": [Function],
        "findAllByText": [Function],
        "findAllByTitle": [Function],
        "findByAltText": [Function],
        "findByDisplayValue": [Function],
        "findByLabelText": [Function],
        "findByPlaceholderText": [Function],
        "findByRole": [Function],
        "findByTestId": [Function],
        "findByText": [Function],
        "findByTitle": [Function],
        "getAllByAltText": [Function],
        "getAllByDisplayValue": [Function],
        "getAllByLabelText": [Function],
        "getAllByPlaceholderText": [Function],
        "getAllByRole": [Function],
        "getAllByTestId": [Function],
        "getAllByText": [Function],
        "getAllByTitle": [Function],
        "getByAltText": [Function],
        "getByDisplayValue": [Function],
        "getByLabelText": [Function],
        "getByPlaceholderText": [Function],
        "getByRole": [Function],
        "getByTestId": [Function],
        "getByText": [Function],
        "getByTitle": [Function],
        "queryAllByAltText": [Function],
        "queryAllByDisplayValue": [Function],
        "queryAllByLabelText": [Function],
        "queryAllByPlaceholderText": [Function],
        "queryAllByRole": [Function],
        "queryAllByTestId": [Function],
        "queryAllByText": [Function],
        "queryAllByTitle": [Function],
        "queryByAltText": [Function],
        "queryByDisplayValue": [Function],
        "queryByLabelText": [Function],
        "queryByPlaceholderText": [Function],
        "queryByRole": [Function],
        "queryByTestId": [Function],
        "queryByText": [Function],
        "queryByTitle": [Function],
        "rerender": [Function],
        "unmount": [Function],
      }
    `);
  });
});
