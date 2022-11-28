import { route, stringParser } from 'typesafe-routes';

const edit = route('/edit', {}, {});

const user = route('/:userId', { userId: stringParser }, { edit });

export default route('/u', {}, { user });
