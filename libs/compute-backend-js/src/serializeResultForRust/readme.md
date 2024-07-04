# How Serialization Works

The serialization format is complicated enough to need its own explainer, so here it is.

The TypeScript type for serialized data is:

```TypeScript
type SerializedResult = {
  type: BigUint64Array;
  data: Uint8Array;
};
```

The raw data is laid out sequentially in `data`, with no annotation. The type describes the shape of the data, so that it can be read correctly. There are two types of type annotation: uncompressed, and compressed. It's much easier to understand uncompressed type annotations, so we'll start with those first.

## Uncompressed Type Annotations

For a single atomic value (like a string, fraction, or boolean), a type has the form `[kind] [offset] [length]`, which we represent with three unsigned, 64-bit integers. The kind integer is self explanatory, it describes the kind of the data, which could also be called the type ordinarily, but I'm using "kind" in this case, to avoid confusion with the full kind/offset/length type description. The kind uses the encoding:

```
0 = Boolean
1 = Fraction
2 = Float
3 = String
4 = Column
```

There is more to this integer, but we won't discuss that until we look at compressed type annotations.

Next, the offset integer is the index of the first byte in the data array that represents this value. For example, if your data is just a single byte representing a boolean, the offset for that boolean will be zero.

The final type integer represents the length of the data in the data array in bytes. For example, a `Fraction` is made up of two 64-bit integers, so its length will be `(64 / 8) * 2 = 16`, a boolean is just one byte, so its length is just `1`. So a `SerializedResult` representing `true` would look like this in memory:

```
value = true

type: [0][0][1]
data: [1]
```

While a string would look like this:

```
value = "Hello"

type: [3][0][5]
data: [H][e][l][l][o]
```

For the time being, `Column` is our only collection type. A column type is represented by the kind column, followed by the type description, or type descriptions, for its contents. So a column of strings would look like this:

```
value = ["hi", "bye"]

type: [4][0][5] [3][0][2] [3][2][3] # spacing added for clarity
data: [h][i][b][y][e]
```

The type here is a bit more complicated, so let's break it down. `[4][0][5]` represents the column, whose data starts at 0 and has a length of 5. `[3][0][2]` represents the string `"hi"`, whose data starts at 0, and has a length of 2. `[3][2][3]` represents the second value in the column, the string `"bye"`, again its data starts at index 2, and has length 3. Now how about a column of columns of strings:

```
value = [["a", "b"], ["c", "d"]]

type: [4][0][4] [4][0][2] [3][0][1] [3][1][1] [4][2][2] [3][2][1] [3][3][1]
data: [a][b][c][d]
```

Usually, we use outfix notation (i.e. brackets) to organise this sort of hierarchical data, so it might not be immediately obvious how we're to make sense of this linear listing of types. Columns in DeciPad have a single type, but naively, this type could plausibly be read `[["a"], "b", ["c"], "d"]`, `[["a"], "b", [], "c", "d"]`, `[[], "a", "b", [], "c", "d"]` etc. Except that it can't. Notice that to read it in any way other than the intended format, would mean violating the length constraints of the inner arrays, which are each two bytes long.

So what we actually do to read this data is:

1. read the 1st type as a column with offset 0 and length 4
2. start reading in contents for the column with a loop that terminates once we get to byte 4
   1. read the 2nd type as a column with offset 0 and length 2
   2. start reading in contents for the column with a loop that terminates once we get to byte `offset + length = 0 + 2 = 2`
      1. read the 3rd type as a string with offset 0 and length 1
      2. read "a" from byte 0
      3. read the 4th type as a string with offset 1 and length 1
      4. read "b" from byte 1
      5. terminate the loop
   3. read the 5th type as a column with offset 2 and length 2
   4. start reading in contents for the column with a loop that terminates once we get to byte `offset + length = 2 + 2 = 4`
      1. read the 6th type as a string with offset 3 and length 1
      2. read "a" from byte 3
      3. read the 4th type as a string with offset 4 and length 1
      4. read "b" from byte 4
      5. terminate the loop
   5. terminate the loop

Sorry if that was a bit laborious.

You may notice, in this serialization, the length of the type (21 bytes) has already exceeded the length of the data (4 bytes). Because the bottom level type in this example is a string, a variable length type, there's not much we can do about that. Each strings offset and length has to be noted, or we've no way of making sense of the data. But we don't always have to labour under such conditions. Sometimes we can use...

## Compressed Type Anontations

When the leaf nodes of a nested data structure have a known length, we can start to be clever about how we represent them. For example, three consecutive booleans can naively be annotated with `[0][0][1] [0][1][1] [0][2][1]`, or we could represent them with a single type `[0'][3][1]` where `0'` (zero prime) represents a boolean that's been annotated to show that it's the compressed form of a boolean type, `3` is the "count" of instances of the type, and `1` is the size of the type. In general this has the form `[type'][count][size]`.

You might be wondering how a type is marked as a compressed type, and the answer is that we set the first bit of the type integer to 1. This halves the size of our possible type space from 2^64 to 2^63, but I daresay we'll cope. We can encode and decode our compression marker with the following operations

```TypeScript
const encode = n => n | (1n << 63n)
const decode_compression_bit = n => (n >> 63n) & 1
const decode_type_int = n => n & 0x7FFFFFFFFFFFFFFF
```

Once we know that a type is compressed, we can decompress it with a loop that progresses along the data array `count` times, deserializing `size`-sized chunks.

Note that there are two limitations to how compressed type annotations can be used. Firstly, a compressed type annotation can't be the first type in a type description. A serialized result represents one single result, while compressed type annotations imply more than one result, so compressed type annotations can only ever appear as the sub-type of a collection type, like a column. Secondly, a compressed type annotation can only be followed by more compressed type annotations, or else by nothing. For example, in a column of columns of booleans, the columns of booleans can both be compressed, but a column of columns of strings will have to be entirely uncompressed, because strings don't have a fixed size. Another way of looking at this, is that the data must be rectangular, cuboidal, or hyperrectangular, e.g. when visualised in n-dimensions, the data should have flat sides. So:

```
[1][1][1]
[1][1][1]
```

can be compressed. But:

```
[1][1][1]
[1][1][1][1]
```

can't be.
