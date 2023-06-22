import {
  InlineChildren,
  InlineDescendant,
  MyValue,
  TopLevelValue,
} from '@decipad/editor-types';

const CODE_DELIMITER = '```';

export const inlineChildToString = (child: InlineDescendant): string => {
  if (!('type' in child)) {
    return child.text;
  }
  switch (child.type) {
    case 'a': {
      return `[${inlineChildrenToString(child.children)}](${child.url})`;
    }
    case 'inline-number': {
      return inlineChildrenToString(child.children);
    }
    case 'smart-ref': {
      return inlineChildrenToString(child.children);
    }
  }
};

const inlineChildrenToString = (children: InlineChildren): string => {
  return children.reduce((str, value) => {
    return `${str}${inlineChildToString(value)}`;
  }, '');
};

export const valueToMarkup = (value: TopLevelValue): string => {
  switch (value.type) {
    case 'p': {
      return inlineChildrenToString(value.children);
    }
    case 'code_line': {
      return `${CODE_DELIMITER}\n${inlineChildrenToString(
        value.children
      )}\n${CODE_DELIMITER}`;
    }
    case 'table': {
      // interface TableElement extends BaseElement {
      //   type: typeof ELEMENT_TABLE;
      //   // track the format of the table, IE what does a smartref mean
      //   version?: number;
      //   children: [TableCaptionElement, TableHeaderRowElement, ...TableRowElement[]];
      //   color?: string;
      //   icon?: string;
      //   isCollapsed?: boolean;
      //   hideFormulas?: boolean;
      // }
      const tableCaptionEl = value.children[0];
      const [tableVariableNameEl, ...tableColumnFnEls] =
        tableCaptionEl.children;

      tableColumnFnEls.map((x) => {
        const { columnId, children } = x;
        const formula = inlineChildrenToString(children);
        return { columnId, formula };
      });

      const tableName = tableVariableNameEl.children[0].text;
    }
    default: {
      return '';
    }
  }
};

export const valuesToMarkup = (values: MyValue): string => {
  return values.reduce((str, value) => {
    return `${str}\n${valueToMarkup(value)}`;
  }, '');
};
