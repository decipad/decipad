import moo from 'moo';

export const lexer = moo.states({
  main: {
    ws: { match: /[ \t\n\v\f]+/, lineBreaks: true },

    // Punctuation
    equalSign: '=',

    dot: '.',
    bang: '!',
    percent: '%',
    leftParen: '(',
    rightParen: ')',
    leftSquareBracket: '[',
    rightSquareBracket: ']',
    leftCurlyBracket: '{',
    rightCurlyBracket: '}',
    minus: '-',
    plus: '+',
    times: '*',
    caret: '^',
    slash: '/',
    lessThan: '<',
    greaterThan: '>',
    colon: ':',
    equals: '==',
    notEquals: '!=',
    comma: ',',

    andSign: '&&',
    orSign: '||',

    // Move into the "date" state
    // https://www.npmjs.com/package/moo#states
    beginDate: {
      match: /date *\(/,
      push: 'date',
    },

    identifier: {
      match: /[a-zA-Z$][a-zA-Z0-9_$]*/,
      type: moo.keywords({
        ifKw: 'if',
        thenKw: 'then',
        elseKw: 'else',
        trueKw: 'true',
        falseKw: 'false',
        andKw: 'and',
        inKw: 'in',
        byKw: 'by',
        dateKw: 'date',
        throughKw: 'through',
        importDataKw: 'import_data',
      }),
    },
    number: /[0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/,
    string: {
      // Adding control characters to comply with https://json.org
      /* eslint-disable-next-line no-control-regex */
      match: /"(?:[^\\"\0-\x1F\x7F]|\\u[0-9a-fA-F]{4}|\\["\\/bfnrt])+"/,
      value: (validJsonString: string) => JSON.parse(validJsonString),
    },
  },
  date: {
    digits: /[0-9]+/,
    punc: /[T.:/+-]/,
    ws: /[ \t]+/,
    monthName: /[a-zA-Z]+/,
    endDate: {
      match: /\)/,
      pop: 1,
    },
  },
});
