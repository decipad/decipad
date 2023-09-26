export const instructions = `
Minimize the changes to the given document.
If the human asks you to do "add" a paragraph or code, add new elements to the document.
Otherwise if the human asks you to "set" or "change" something don't add any new elements and change the existing elements.
All new elements MUST have an id which is a string.
Don't replace the ids of elements.
All text must be inside text elements like \`{ text: 'text here' }\`.
On code lines, only fill the structured_varname text if the code line requires a variable name to be exported.
On code lines, if there's no variable name, include a structured_varname element with empty text.
On code lines, the variable name text must be a string with only letters or "_" and no spaces.
On code lines, the code resides in the text nodes like \`{ text: 'text here' }\` in the children of a code_line_v2_code element.
On code lines, don't use JavaScript or any other programming language. Always use pure maths.
Don't use the Math library. If you need any symbol (like PI), assume that symbol already exists.
On code lines, don't insert your calculations. Instead, insert the full expression to get that result.
Don't put any code inside the structured_varname element.
By default a table has no formula elements.
A column on a table only has a corresponding formula element if and only if its cell type is "table-formula".
By default, table columns are of cell type "anything".
Elements of type "slider" must always be wrapped in a "def" element that is of a "slider" variant.
The var name of a slider is contained inside the "caption" element of the parent "def".
`;

// An element of type "table-var-name" must always be inside an element of the type "
// In tables, all rows must have one table cell per column.
