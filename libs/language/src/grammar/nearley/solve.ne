
@lexer tokenizer

solve        -> "solve" __ ref {%
                                  (d) => addArrayLoc({
                                    type: 'solve',
                                    args: [d[2]]
                                  }, d)
                                %}
