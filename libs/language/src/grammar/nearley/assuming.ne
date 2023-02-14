@lexer tokenizer

assumingExp   -> identifier _ "assuming" _ assumptions  {%
                                                (d) => {
                                                  return addArrayLoc({
                                                    type: 'directive',
                                                    args: ['assuming', d[0].name, ...d[4]]
                                                  }, d)
                                                }
                                                %}

assumptions   -> assumption                     {% (d) => [d[0]] %}
assumptions   -> assumptions _ "," _ assumption {% (d) => d[0].concat([d[4]]) %}

assumption    -> identifier _ "=" _ expression  {%
                                                (d) => {
                                                  return addArrayLoc({
                                                    type: 'directive',
                                                    args: ['assumption', d[0].name, d[4]]
                                                  }, d)
                                                }
                                                %}
