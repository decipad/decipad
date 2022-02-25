@lexer tokenizer

setStatement   -> identifier _ "=" _ "categories" _ expression {%
                                                            (d) => {
                                                              return addArrayLoc({
                                                                type: 'set',
                                                                args: [
                                                                  addLoc({
                                                                    type: 'setdef',
                                                                    args: [d[0].name]
                                                                  }, d[0]),
                                                                  d[6]
                                                                ]
                                                              }, d)
                                                            }
                                                            %}
