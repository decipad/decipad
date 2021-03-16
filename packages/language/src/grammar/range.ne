range -> "[" _ expression rangeParcelSeparator expression _ "]"   {%
                                                              (d, l) => {
                                                                return {
                                                                  type: 'range',
                                                                  args: [
                                                                    d[2],
                                                                    d[4]
                                                                  ],
                                                                  location: l,
                                                                  length: lengthOf(d)
                                                                }
                                                              }
                                                              %}

rangeParcelSeparator -> ((__ "through" __)  | (_ ".." _))         {%
                                                              (d, l) => ({
                                                                location: l,
                                                                length: lengthOf(d[0][0])
                                                              })
                                                              %}