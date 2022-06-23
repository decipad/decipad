import { BaseRange, Path } from "slate";

export const DECORATE_CODE_VARIABLE = 'decorate_code_variable';
export const DECORATE_SYNTAX_ERROR = 'decorate_syntax_error';
export const DECORATE_AUTO_COMPLETE_MENU = 'decorate_auto_complete_menu';
export const DECORATE_INLINE_NUMBER = 'decorate_inline_number';

export interface InlineNumberDecoration extends BaseRange{
  type: 'varDef';
  varType: 'number';
  number: string;
  unit: string;
path: Path
}
