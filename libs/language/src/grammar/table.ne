@lexer tokenizer

#############
### Table ###
#############

table -> "{" tableContents "}"                          {%
                                                        (d) => {
                                                          return addArrayLoc({
                                                            type: 'table',
                                                            args: d[1],
                                                          }, d)
                                                        }
                                                        %}

tableContents -> _                                      {% (d) => [] %}

tableContents -> _ tableItem (tableSep tableItem):* _   {%
                                                        ([_ws, first, rest]) => {
                                                          const coldefs = [first]

                                                          for (const [_sep, coldef] of rest ?? []) {
                                                            coldefs.push(coldef)
                                                          }

                                                          return coldefs
                                                        }
                                                        %}

tableItem -> identifier                                 {%
                                                        ([ref]) => {
                                                          return addLoc({
                                                            type: 'table-column',
                                                            args: [
                                                              addLoc({ type: 'coldef', args: [ref.name] }, ref),
                                                              addLoc({ type: 'ref', args: [ref.name] }, ref),
                                                            ]
                                                          }, ref)
                                                        }
                                                        %}

tableItem -> "..." ref                                  {%
                                                        (d) => {
                                                          return addArrayLoc({
                                                            type: 'table-spread',
                                                            args: [d[1]]
                                                          }, d)
                                                        }
                                                        %}

tableItem -> identifier _ "=" _ expression              {%
                                                        (d) => {
                                                          const ref = d[0]

                                                          const colDef = addLoc({
                                                            type: 'coldef',
                                                            args: [ref.name],
                                                          }, ref)

                                                          return addArrayLoc({
                                                            type: 'table-column',
                                                            args: [colDef, d[4]]
                                                          }, d)
                                                        }
                                                        %}

tableItem -> identifier _ functionDefArgs _ "=" _ expression  {%
                                                        (d) => {
                                                          const [theDef, , argumentNames, , , , body] = d

                                                          const colDef = addLoc({
                                                            type: 'coldef',
                                                            args: [theDef.name],
                                                          }, theDef)

                                                          return addArrayLoc({
                                                            type: 'table-formula',
                                                            args: [
                                                              colDef,
                                                              argumentNames,
                                                              addArrayLoc({
                                                                type: 'block',
                                                                args: [body]
                                                              }, body)
                                                            ]
                                                          }, d)
                                                        }
                                                        %}

tableSep -> (__n | _ "," _)                             {% id %}
