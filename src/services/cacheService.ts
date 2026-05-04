import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 3600, checkperiod: 600 });

export const get = (key: string): unknown | undefined => {
  return cache.get(key);
};

export const set = (key: string, value: unknown): boolean => {
  return cache.set(key, value);
};

export const del = (key: string): number => {
  return cache.del(key);
};
