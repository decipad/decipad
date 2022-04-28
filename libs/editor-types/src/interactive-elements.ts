import {
  ELEMENT_FETCH,
  ELEMENT_INPUT,
  ELEMENT_TABLE_INPUT,
  ELEMENT_PLOT,
  Node,
  BaseElement,
  TableData,
  EmptyText,
  PlainText,
  BlockElement,
} from '.';
import {
  ELEMENT_CAPTION,
  ELEMENT_EXPRESSION,
  ELEMENT_SLIDER,
  ELEMENT_VARIABLE_DEF,
} from './element-kinds';

export interface TableElement extends BaseElement {
  type: typeof ELEMENT_TABLE_INPUT;
  children: [EmptyText];
  tableData: TableData;
}
export interface FetchElement extends BaseElement {
  type: typeof ELEMENT_FETCH;
  children: [EmptyText];
  'data-auth-url': string;
  'data-contenttype': string;
  'data-error': string;
  'data-external-data-source-id': string;
  'data-external-id': string;
  'data-href': string;
  'data-provider': string;
  'data-varname': string;
}
export interface PlotElement extends BaseElement {
  type: typeof ELEMENT_PLOT;
  title?: string;
  colorScheme?: string;
  sourceVarName: string;
  markType:
    | 'bar'
    | 'circle'
    | 'square'
    | 'tick'
    | 'line'
    | 'area'
    | 'point'
    | 'arc';
  xColumnName: string;
  yColumnName: string;
  sizeColumnName: string;
  colorColumnName: string;
  thetaColumnName: string;
  children: [EmptyText];
}
export interface InputElement extends BaseElement {
  type: typeof ELEMENT_INPUT;
  children: [EmptyText];
  value: string;
  variableName: string;
}

export interface CaptionElement extends BaseElement {
  type: typeof ELEMENT_CAPTION;
  children: [PlainText];
}

export interface ExpressionElement extends BaseElement {
  type: typeof ELEMENT_EXPRESSION;
  children: [PlainText];
}

export interface SliderElement extends BaseElement {
  type: typeof ELEMENT_SLIDER;
  max: number;
  min: number;
  step: number;
  value: number;
  children: [EmptyText];
}

interface VariableBaseElement<V extends string, T extends BlockElement>
  extends BaseElement {
  type: typeof ELEMENT_VARIABLE_DEF;
  variant: V;
  children: [CaptionElement, T];
}

export type VariableDefinitionElement = VariableBaseElement<
  'input',
  ExpressionElement
>;

export type VariableSliderElement = VariableBaseElement<
  'slider',
  SliderElement
>;

export type InteractiveElement =
  | TableElement
  | FetchElement
  | PlotElement
  | InputElement
  | VariableDefinitionElement
  | VariableSliderElement;

export type VariableElement = VariableDefinitionElement | VariableSliderElement;

export const interactiveElementKinds: ReadonlyArray<
  InteractiveElement['type']
> = [
  ELEMENT_FETCH,
  ELEMENT_INPUT,
  ELEMENT_TABLE_INPUT,
  ELEMENT_PLOT,
  ELEMENT_VARIABLE_DEF,
] as const;

export const isInteractiveElement = (node: Node): node is InteractiveElement =>
  'type' in node && interactiveElementKinds.includes(node.type);
