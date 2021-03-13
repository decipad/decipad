############
### Date ###
############

date -> "Y" dateYear                                    {%
                                                        (d, l) => ({
                                                          type: 'date',
                                                          args: [
                                                            'year',
                                                            d[1].year
                                                          ],
                                                          location: l,
                                                          length: lengthOf(d)
                                                        })
                                                        %}

date -> dateYear dateSeparator dateMonth                {%
                                                        (d, l) => ({
                                                          type: 'date',
                                                          args: [
                                                            'year',
                                                            d[0].year,
                                                            'month',
                                                            d[2].month,
                                                          ],
                                                          location: l,
                                                          length: lengthOf(d)
                                                        })
                                                        %}

date -> dateYear dateSeparator dateMonth dateSeparator dateDay {%
                                                        (d, l) => ({
                                                          type: 'date',
                                                          args: [
                                                            'year',
                                                            d[0].year,
                                                            'month',
                                                            d[2].month,
                                                            'day',
                                                            d[4].day
                                                          ],
                                                          location: l,
                                                          length: lengthOf(d)
                                                        })
                                                        %}


dateYear -> [0-9] [0-9] [0-9] [0-9]                     {%
                                                        (d, l, reject) => {
                                                          return {
                                                            year: parseInt(d.join('')),
                                                            location: l,
                                                            length: lengthOf(d)
                                                          }
                                                        }
                                                        %}

dateMonth -> [0-9] [0-9]                                {%
                                                        (d, l, reject) => {
                                                          const month = parseInt(d.join(''))
                                                          if (month < 1 || month > 12) {
                                                            return reject
                                                          }
                                                          return {
                                                            month,
                                                            location: l,
                                                            length: lengthOf(d)
                                                          }
                                                        }
                                                        %}

dateDay -> [0-9] [0-9]                                  {%
                                                        (d, l, reject) => {
                                                          const day = parseInt(d.join(''))
                                                          if (day < 1 || day > 31) {
                                                            return reject
                                                          }
                                                          return {
                                                            day,
                                                            location: l,
                                                            length: lengthOf(d)
                                                          }
                                                        }                                                        %}

dateSeparator -> [\-/]
