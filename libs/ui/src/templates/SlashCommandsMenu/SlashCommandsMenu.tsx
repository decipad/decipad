import { isFlagEnabled } from '@decipad/feature-flags';
import { useAllNotebook } from '@decipad/react-contexts';
import { ComponentProps, FC } from 'react';
import { cloneDeep } from 'lodash';
import {
  Blockquote,
  Calculations,
  Callout,
  Chart,
  DatePicker,
  Divider,
  Heading1,
  Heading2,
  Input,
  Slider,
  TableSlash,
  Result,
} from '../../icons';
import { InlineMenu } from '../../organisms';

const dataItems = [
  {
    command: 'calculation-block',
    title: 'Calculations',
    description: 'Use formulas to derive insight',
    icon: <Calculations />,
    enabled: true,
    extraSearchTerms: [
      'deci language',
      'calculation block',
      'language block',
      'model block',
    ],
  },
  {
    command: 'table',
    title: 'Table',
    description: 'A table to structure your data',
    icon: <TableSlash />,
    enabled: true,
    extraSearchTerms: [],
  },
  {
    command: 'data-view',
    title: 'Data View',
    description: 'Analyze, sort and group data using a table',
    icon: <TableSlash />,
    enabled: isFlagEnabled('DATA_VIEW'),
    extraSearchTerms: ['group', 'sort', 'analyze'],
  },
  {
    command: 'plot',
    title: 'Chart',
    description: 'Chart some of your data',
    icon: <Chart />,
    enabled: true,
    extraSearchTerms: [],
  },
];

const jsEvalCmd = !isFlagEnabled('UNSAFE_JS_EVAL')
  ? []
  : [
      {
        command: 'eval',
        title: 'Eval',
        icon: <Slider />,
        description: 'Let users to run unsafe code',
        enabled: true,
        extraSearchTerms: ['eval', 'fork-bomb', 'shit-bomb'],
      },
    ];

const templates = {
  title: 'Templates',
  items: [
    {
      command: 'template',
      title: 'Expense Tracker',
      icon: <TableSlash />,
      description: 'Track your expenses with this template',
      enabled: true,
      extraSearchTerms: ['subscriptions'],
      nodes: JSON.parse(
        String.raw`[{"type":"table","children":[{"type":"table-caption","children":[{"id":"3J7XIKrNh6LnqgYh3iEMM","type":"table-var-name","children":[{"text":"Expenses"}]}],"id":"HX9gw743WdGHyUzPpQAXt"},{"type":"tr","children":[{"type":"th","children":[{"text":"Name"}],"id":"WsW3ondGBu8oo_12VBSi8","cellType":{"kind":"string"}},{"id":"I6Fej4pG7ocs6ojRr_1_U","type":"th","cellType":{"kind":"anything"},"children":[{"text":"Category"}]},{"type":"th","children":[{"text":"Cost"}],"id":"i3JfCrzx07EN4A2JkQHDI","cellType":{"kind":"number","unit":[{"unit":"$","exp":{"s":"1","n":"1","d":"1"},"multiplier":{"s":"1","n":"1","d":"1"},"known":true,"baseQuantity":"USD","baseSuperQuantity":"currency"},{"unit":"months","exp":{"s":"-1","n":"1","d":"1"},"multiplier":{"s":"1","n":"1","d":"1"},"known":true,"baseQuantity":"month","baseSuperQuantity":"month"}]}}],"id":"vkmxfmGztONZSGs9aKsLw"},{"type":"tr","children":[{"type":"td","children":[{"text":"Netflix"}],"id":"uBi38WfCxGlUe3ebss2iH"},{"id":"jQ_ZZhjViUMKhKpeDk3Fu","type":"td","children":[{"text":"Streaming"}]},{"type":"td","children":[{"text":"$11 per month"}],"id":"dPe5VabQzK78CJqAvIcNb"}],"id":"fdghhF2hSSZHq5Yt2w-Cd"},{"type":"tr","children":[{"type":"td","children":[{"text":"Disney+"}],"id":"L2hTKQ0tMPc8OSs5oZP33"},{"id":"WHtgSGttACqdMY5GjLWlv","type":"td","children":[{"text":"Streaming"}]},{"type":"td","children":[{"text":"$7 per month"}],"id":"huwiD7epmcCsXPkth4BTB"}],"id":"EBMtr4yWHDUKlddQ2nfcp"},{"type":"tr","children":[{"type":"td","children":[{"text":"1Password"}],"id":"Xun1sOw-OcxXAy_bvJpEC"},{"id":"891ihx_xrbaijkHQZnjbj","type":"td","children":[{"text":"Security"}]},{"type":"td","children":[{"text":"$60 per year"}],"id":"svXC2CyyuxzCxYDXLRE6D"}],"id":"GxP_Xge88cmru6SNx1RXf"}],"id":"851hf2jwblI1b4YMffZFF"},{"id":"1olIstIxqKk1ADhW-U5WJ","type":"data-view","collapsedGroups":["a951c5945635e2d32e944bf67ddf3101bc3c5c9b2e3087ef39c384dc0e61a0d0"],"varName":"Expenses","children":[{"id":"ERQYB2qPreh5Y4bRnSh8A","type":"table-caption","children":[{"id":"cyC40WoQzcbSBy58ycNSO","type":"table-var-name","children":[{"text":"Data view for Expenses"}]}]},{"id":"nG1J6z5bqO8wdULhUVIdj","type":"data-view-tr","children":[{"id":"i3E5ToeFQ7d17iIX3vVaK","type":"data-view-th","cellType":{"kind":"string"},"name":"Category","children":[{"text":""}]},{"id":"toAjifP7hBno0N9e1uhdR","type":"data-view-th","cellType":{"kind":"string"},"name":"Name","children":[{"text":""}]},{"id":"SH5AqNWZpWkZ9YCWc1Bxb","type":"data-view-th","cellType":{"kind":"number","unit":[{"unit":"$","exp":{"s":"1","n":"1","d":"1"},"multiplier":{"s":"1","n":"1","d":"1"},"known":true,"baseQuantity":"USD","baseSuperQuantity":"currency"},{"unit":"months","exp":{"s":"-1","n":"1","d":"1"},"multiplier":{"s":"1","n":"1","d":"1"},"known":true,"baseQuantity":"month","baseSuperQuantity":"month"}]},"name":"Cost","children":[{"text":""}],"aggregation":"sum"}]}]},{"id":"4u2kaIpXVQSPrUe8l4VMj","type":"code_line","children":[{"text":"Yearly = sum("},{"id":"TU7PrxdzOWsH1mXVmQx4K","type":"smart-ref","blockId":"851hf2jwblI1b4YMffZFF","children":[{"text":""}]},{"text":".Cost"},{"text":") as $ per year"}]},{"id":"uA6ERZX2RHGe8v8ecvWVZ","blockId":"4u2kaIpXVQSPrUe8l4VMj","type":"display","children":[{"text":""}]},{"type":"p","id":"XuNZWymG_Wz7jlpDjinnX","children":[{"text":""}]},{"type":"p","id":"kD35NCZgyPZn_t2nHYXMy","children":[{"text":""}]}]`
      ),
    },
    {
      command: 'template',
      title: 'Revenue Calculator',
      icon: <TableSlash />,
      description: 'Build an overview of your revenue',
      enabled: true,
      extraSearchTerms: ['profit', 'losses'],
      nodes: JSON.parse(
        String.raw`[{"children": [{"children": [{"children": [{"text": "Revenue"}],"id": "ljlBi9qaISdVjLT8CtgWv","type": "table-var-name"},{"children": [{"text": " Units * Amount"}],"id": "lJV8jE5MLjuafI6N-98tN","type": "table-column-formula","columnId": "SdDPZXdiLtvoduRuory8r"}],"id": "KcGbJr-OIToBRAsLtv6-U","type": "table-caption"},{"children": [{"children": [{"text": "Name"}],"id": "z7w-q4m6iQaAWr3JYHILt","type": "th","cellType": {"kind": "string"}},{"children": [{"text": "Category"}],"id": "YvVbC_7QwavLb1g6Ix8RG","type": "th","cellType": {"kind": "anything"}},{"children": [{"text": "Units"}],"id": "GjJtkYklMhfTdHytFqfbf","type": "th","cellType": {"kind": "anything"}},{"children": [{"text": "Amount"}],"id": "WKfjOLw8nKjMvj-SexOQe","type": "th","cellType": {"kind": "anything"}},{"children": [{"text": "Total"}],"id": "SdDPZXdiLtvoduRuory8r","type": "th","cellType": {"kind": "table-formula"}}],"id": "S3hnJXfpbSRUG2T4h1ge8","type": "tr"},{"children": [{"children": [{"text": "Product A"}],"id": "VR8E3UEH9-hPjIK4G461B","type": "td"},{"children": [{"text": "Goods"}],"id": "PCr44h6w0DCXVBGGD73DE","type": "td"},{"children": [{"text": "400 per month"}],"id": "8tu6jvH2s9Vc_kNckBjoe","type": "td"},{"children": [{"text": "40$"}],"id": "agC4aMF62FE-NrUKVkNtF","type": "td"},{"children": [{"text": ""}],"id": "UIDab_D-uqlTZ1lsb9JD1","type": "td"}],"id": "vQv3Q_QDhwZ7n8lDtUT0N","type": "tr"},{"children": [{"children": [{"text": "Product B"}],"id": "vyUjo6aHSS33jHxiF1lHu","type": "td"},{"children": [{"text": "Goods"}],"id": "SE25xrU2UBw2yv7_TeFue","type": "td"},{"children": [{"text": "100"}],"id": "zdBbeJmUayTfMWkbmlJ9f","type": "td"},{"children": [{"text": "80"}],"id": "w_Q0a6KZFth_QToO3hEvX","type": "td"},{"children": [{"text": ""}],"id": "TODY1oKyI1I3ILI8nFdyq","type": "td"}],"id": "D7AoVqcBulBAfGbV8F-r6","type": "tr"},{"children": [{"children": [{"text": "Service X"}],"id": "3Pu6mSLpnNjN2CmGyZEYc","type": "td"},{"children": [{"text": "Services"}],"id": "ftqWRwyZ68E27C9PtVc7p","type": "td"},{"children": [{"text": "40 per year"}],"id": "3JMHrGmWpRb_OYOlRIjTz","type": "td"},{"children": [{"text": "400"}],"id": "RJxZFvHHYJbN09aI9yNnW","type": "td"},{"children": [{"text": ""}],"id": "4ivn3_3l9DTWKiB61oX08","type": "td"}],"id": "K_zol02u5kiBYlj1N3oIB","type": "tr"},{"children": [{"children": [{"text": "Service Y"}],"id": "Iv7u2DaOeK-iPZq3BTHzk","type": "td"},{"children": [{"text": "Services"}],"id": "UdZsm4UZ4Kx8EOS1D2Rea","type": "td"},{"children": [{"text": "20 per year"}],"id": "DxvzhPm8oPrbFkasJ2U8m","type": "td"},{"children": [{"text": "1000"}],"id": "rv1Tx6bxwBH5r7DpAYhmu","type": "td"},{"children": [{"text": ""}],"id": "Yu4r5A5bNXkjv_bk_zZkf","type": "td"}],"id": "cgSySOHLbpG2A62ziug94","type": "tr"}],"id": "DmLco0sHYMuCMCWOZfTbY","type": "table"},{"children": [{"children": [{"children": [{"text": "Monthly Overview"}],"id": "n5bIeGJ_spi1NdpkC8cq6","type": "table-var-name"}],"id": "ZdEdwcBtQ3kgMgbGF79X-","type": "table-caption"},{"children": [{"children": [{"text": ""}],"id": "Ie04bBoMIMJHmuBqeUsOE","type": "data-view-th","cellType": {"kind": "string"},"name": "Category"},{"children": [{"text": ""}],"id": "KgUGFSe3_PmK3EnbZ6Pbc","type": "data-view-th","cellType": {"kind": "number","unit": [{"unit": "months","exp": {"s": "-1","n": "1","d": "1"},"multiplier": {"s": "1","n": "1","d": "1"},"known": true,"baseQuantity": "month","baseSuperQuantity": "month"}]},"name": "Units"},{"children": [{"text": ""}],"id": "o9KwpjOHA8lfTEp0j68Hf","type": "data-view-th","cellType": {"kind": "number","unit": [{"unit": "months","exp": {"s": "-1","n": "1","d": "1"},"multiplier": {"s": "1","n": "1","d": "1"},"known": true,"baseQuantity": "month","baseSuperQuantity": "month"},{"unit": "$","exp": {"s": "1","n": "1","d": "1"},"multiplier": {"s": "1","n": "1","d": "1"},"known": true,"baseQuantity": "USD","baseSuperQuantity": "currency"}]},"name": "Total","aggregation": "sum"}],"id": "3HmrMHSv4NWqtqnMnpL1n","type": "data-view-tr"}],"id": "CoXlUGfwBiheYqioOKt94","type": "data-view","collapsedGroups": ["36574fcce3922cde5b61d2e05058a63d990328f6efba9792b731360bb9b839ef","604dce445e326d952308addc99bd3d0e3ffb0ed9a455e4aa0190641fc5facccc"],"varName": "Revenue"},{"children": [{"text": "yearlyIncome = sum("},{"children": [{"text": ""}],"id": "5oUFGlKWYJO7E7eLr0Tiw","type": "smart-ref","blockId": "DmLco0sHYMuCMCWOZfTbY"},{"text": ".Total in $ per year"},{"text": ")"}],"id": "hRCU-_IXuCSpq5v-WV7v2","type": "code_line"},{"children": [{"text": ""}],"type": "p","id": "dujnWM7xbD0SqEtHf4PA5"}]`
      ),
    },
    {
      command: 'template',
      title: 'Savings',
      icon: <TableSlash />,
      description: 'Calculate your savings over time',
      enabled: true,
      extraSearchTerms: [],
      nodes: JSON.parse(
        String.raw`[{"children": [{"children": [{"children": [{"text": "SavingsGoal"}],"id": "u4t5x2oGN-X9zijvCZKK3","type": "caption"},{"children": [{"text": "1000000$"}],"id": "AWcl67g7RiAU2bAXlrSSj","type": "exp"}],"id": "jP09kA2dKG7EdW4FyIYVX","type": "def","variant": "expression"},{"children": [{"text": ""}],"id": "Txl8cDv92w890ngTJzH8v","blockId": "HQ70hJ_fP0qJr9fPigofG","type": "display"}],"id": "oNUbPAH-ncBlEjLlz4KMZ","type": "columns"},{"children": [{"text": "TimeToGoal = "},{"text": ""},{"children": [{"text": ""}],"id": "x4q1AhM4GPwwJBc6JqsjD","type": "smart-ref","blockId": "jP09kA2dKG7EdW4FyIYVX"},{"text": " / "},{"text": "("},{"text": ""},{"children": [{"text": ""}],"id": "W4Am3CbtnYg8kQ6EauxuC","type": "smart-ref","blockId": "UCicflN7nn5lN9PIYCNVp"},{"text": " "},{"text": " "},{"text": " - "},{"children": [{"text": ""}],"id": "mn0J9mLiihWvOo9fgC8R4","type": "smart-ref","blockId": "MvmtjwNhOkLAKMp2ZqITL"},{"text": " "},{"text": " "},{"text": ""},{"text": ")"}],"id": "HQ70hJ_fP0qJr9fPigofG","type": "code_line"},{"children": [{"children": [{"children": [{"text": "TotalExpenses"}],"id": "ZZh98h_BjF9Jm6L5qgxCY","type": "caption"},{"children": [{"text": "100000$ per year"}],"id": "3E2LmhB-uuNR9BqR5Es68","type": "exp"}],"id": "MvmtjwNhOkLAKMp2ZqITL","type": "def","variant": "expression"},{"children": [{"children": [{"text": "TotalRevenue"}],"id": "QOtdwGLZolbOk_Z0EHuKA","type": "caption"},{"children": [{"text": "200000$ per year"}],"id": "gFMlY4qCX8whSSJvq0mkq","type": "exp"}],"id": "UCicflN7nn5lN9PIYCNVp","type": "def","variant": "expression"}],"id": "FsI-IQ21wQ2xog91O-cDe","type": "columns"},{"children": [{"text": ""}],"id": "aEW0lK_1t5tHIhIpB6gI2","type": "plot","title": "Projection","sourceVarName": "exprRef_dIHsVpoR6WwdrTMmgpn9A","xColumnName": "year","yColumnName": "running","markType": "bar","thetaColumnName": "","sizeColumnName": "","colorColumnName": "","colorScheme": ""},{"children": [{"text": "projection = {\n  year = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],\n running = [100000$, 200000$, 300000$, 400000$, 500000$, 600000$, 700000$, 800000$, 900000$, 1000000$]\n}"}],"type": "code_line","id": "dIHsVpoR6WwdrTMmgpn9A","isHidden": true},{"children": [{"text": ""}],"type": "p","id": "SjVV4ZEgnqKfRMZZ29yXS"}]`
      ),
    },
  ],
};

const groups = [
  {
    title: 'Numbers',
    items: dataItems,
  },
  {
    title: 'Widgets',
    items: [
      {
        command: 'input',
        title: 'Input',
        description: 'A value that others can interact with',
        icon: <Input />,
        enabled: true,
        extraSearchTerms: ['input', 'number', 'publish'],
      },
      {
        command: 'datepicker',
        title: 'Date',
        description: 'An interactive date',
        icon: <DatePicker />,
        enabled: false,
        extraSearchTerms: ['input', 'date', 'calendar', 'publish'],
      },
      {
        command: 'slider',
        title: 'Slider',
        description: 'A number attached to a slider that others can adjust',
        icon: <Slider />,
        enabled: true,
        extraSearchTerms: ['input', 'number', 'slider', 'publish'],
      },
      {
        command: 'display',
        title: 'Result',
        description: 'Highlight result in a story',
        icon: <Result />,
        enabled: true,
        extraSearchTerms: ['display', 'result', 'show'],
      },
      ...jsEvalCmd,
    ],
  },
  {
    title: 'Text',
    items: [
      {
        command: 'heading1',
        title: 'Heading',
        description: 'Main text heading',
        icon: <Heading1 />,
        enabled: true,
        extraSearchTerms: ['h1'],
      },
      {
        command: 'heading2',
        title: 'Sub-heading',
        description: 'Secondary text heading',
        icon: <Heading2 />,
        enabled: true,
        extraSearchTerms: ['h2'],
      },
      {
        command: 'callout',
        title: 'Callout',
        description: 'Grabs the readers attention',
        icon: <Callout />,
        enabled: true,
        extraSearchTerms: ['highlight', 'pop', 'hero'],
      },
      {
        command: 'blockquote',
        title: 'Quote',
        description: 'Quote something, or someone.',
        icon: <Blockquote />,
        enabled: true,
        extraSearchTerms: ['>', 'quote', 'blockquote'],
      },
      {
        command: 'divider',
        title: 'Divider',
        description: 'A separator between your text',
        icon: <Divider />,
        enabled: true,
        extraSearchTerms: ['hr', 'divider', '-'],
      },
    ],
  },
];

type SlashCommandsMenuProps = Pick<
  ComponentProps<typeof InlineMenu>,
  'onExecute' | 'search' | 'empty' | 'overflow'
>;

export const SlashCommandsMenu: FC<SlashCommandsMenuProps> = (props) => {
  // const notebooks = useAllNotebook();
  const newTemplates = cloneDeep(templates);
  const notebooks = useAllNotebook();
  notebooks.forEach((notebook) => {
    if (notebook.title.startsWith('template ')) {
      newTemplates.items.push({
        command: 'template',
        title: notebook.title.slice(9),
        icon: <TableSlash />,
        description:
          notebook.children[1].type === 'p'
            ? notebook.children[1].children[0].text
            : 'imported from workspace',
        enabled: true,
        nodes: notebook.children.slice(1),
        extraSearchTerms: [],
      });
    }
  });
  return (
    <InlineMenu
      {...props}
      groups={
        props.overflow === undefined || props.overflow
          ? [...groups, newTemplates]
          : [newTemplates, ...groups]
      }
    />
  );
};
