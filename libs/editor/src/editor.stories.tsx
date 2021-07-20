import React from 'react';
import { NoRuntimeEditor } from './editor.component';

export default {
  title: 'Editor/Examples',
  component: NoRuntimeEditor,
};

export const Default = () => <NoRuntimeEditor />;

Default.storyName = 'No Runtime';
