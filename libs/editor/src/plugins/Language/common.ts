export function getCodeFromBlock(block: SlateNode): string {
  if (block.text) {
    return block.text;
  }
  return (block.children || []).map(getCodeFromBlock).join('\n');
}

export interface SlateNode {
  type: string;
  children?: SlateNode[];
  text?: string;
  id: string;
}

export interface ImportDataNode extends SlateNode {
  'data-varname': string;
  'data-href': string;
  'data-contenttype': string;
}
