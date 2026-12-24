import * as initial from './20261224_135651_initial';
import * as search_and_rls from './20261224_200000_search_and_rls';

export const migrations = [
  { up: initial.up, down: initial.down, name: '20261224_135651_initial' },
  { up: search_and_rls.up, down: search_and_rls.down, name: '20261224_200000_search_and_rls' },
];
