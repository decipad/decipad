import { css, Global } from '@emotion/react';
import { withKnobs } from '@storybook/addon-knobs';
import { addDecorator } from '@storybook/react';
import React from 'react';

const globalStyles = (
  <Global
    styles={css({
      'html, body': {
        margin: 0,
        padding: 0,
        fontFamily: 'sans-serif',
      },
    })}
  />
);

const withEmotion = (StoryFn, context) => {
  return (
    <>
      {globalStyles}
      <StoryFn {...context} />
    </>
  );
};

addDecorator(withKnobs);
addDecorator(withEmotion);
