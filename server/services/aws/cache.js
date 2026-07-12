const cache = new Map();

export const getCached = (key) => {
  const item = cache.get(key);
  if (item && Date.now() < item.expiry) {
    return item.value;
  }
  return null;
};

export const setCache = (key, value, ttlMs = 300000) => { // 5 minutes default
  cache.set(key, { value, expiry: Date.now() + ttlMs });
};
