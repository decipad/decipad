@lexer tokenizer

#############################
### PseudoLambdaParameter ###
#############################

pseudoLambdaParameter    -> %pseudoLambdaParameter      {%
                                                        ([param]) => {
                                                          return addLoc({
                                                            type: 'pseudoLambdaParameter',
                                                            args: ['pseudoLambdaParameter', Number(param.value)],
                                                          }, param)
                                                        }
                                                        %}
