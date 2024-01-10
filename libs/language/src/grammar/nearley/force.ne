
@lexer tokenizer

force        -> "force" __ expression {%
                                        (d) => addArrayLoc({
                                          type: 'force',
                                          args: [d[2]]
                                        }, d)
                                      %}

