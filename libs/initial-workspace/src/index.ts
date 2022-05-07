import gettingStarted from './gettingStarted.json';
import tutorialNotebook from './tutorialNotebook.json';

export const initialWorkspace = {
  notebooks: [
    {
      title: 'Weekend Trip - Example Notebook',
      content: tutorialNotebook,
    },
    {
      title: '👋 Meet Decipad! Learn the basics',
      content: gettingStarted,
    },
  ],
};
