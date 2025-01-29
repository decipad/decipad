import { booleanParser, route, stringParser } from 'typesafe-routes';
import { descriptiveIdParser } from './shared/descriptive-id';
import { SECRET_URL_PARAM } from './shared/secret';

const notebook = route(
  `/:notebook/:tab?&:${SECRET_URL_PARAM}?&:embed?&:scenario?&:alias?&:FilterStartDate?&:FilterInterval?&:FilterLastPeriod?`,
  {
    notebook: descriptiveIdParser,
    tab: stringParser,
    scenario: stringParser,
    alias: stringParser,
    [SECRET_URL_PARAM]: stringParser,
    embed: booleanParser,
    FilterStartDate: stringParser,
    FilterInterval: stringParser,
    FilterLastPeriod: stringParser,
  },
  {}
);

const acceptInvite = route(
  `/:notebook/accept-invite/:invite`,
  { notebook: descriptiveIdParser, invite: descriptiveIdParser },
  {}
);

const addCredits = route(
  `/:notebook/add-credits`,
  { notebook: descriptiveIdParser },
  {}
);

const welcomeNotebook = route(`/welcome`, {}, {});

export default route(
  '/n',
  {},
  { notebook, acceptInvite, welcomeNotebook, addCredits }
);
