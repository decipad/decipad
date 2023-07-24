To make it easier, we created a styles object that is exported from `@decipad/ui`, that contains the some of the styles you will need, such as.
- Colors, this includes background and foreground colors.
- Text colors, we often used scattered colors to describe text, no more.
- Border Colors
- Themed colors.

The point of this object is to reduce the complexity in styling, you now have a centralised place, which has full typescript autocomplete that you can plug into your component.

# Inner workings

In the `Style.ts` file you will see that each part of the object is defined using a css variable. This means that you as a developer will not have to worry about css variables, dark mode, or even themes. These should all be done for you.