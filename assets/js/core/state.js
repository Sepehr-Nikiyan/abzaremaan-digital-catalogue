import { store } from './storage.js';
import { prod, MAX } from './catalog.js';

const validIds = a => (a || []).filter(id => prod(id));

export const state = {
  fav: validIds(store.get('fav', [])),
  cmp: validIds(store.get('cmp', [])).slice(0, MAX),
  recent: validIds(store.get('recent', []))
};