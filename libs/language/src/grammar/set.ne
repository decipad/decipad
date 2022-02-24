@lexer tokenizer

setStatement   -> "set" __ identifier _ "=" _ expression    {%
                                                            (d) => {
                                                              return addArrayLoc({
                                                                type: 'set',
                                                                args: [
                                                                  addLoc({
                                                                    type: 'setdef',
                                                                    args: [d[2].name]
                                                                  }, d[2]),
                                                                  d[6]
                                                                ]
                                                              }, d)
                                                            }
                                                            %}
