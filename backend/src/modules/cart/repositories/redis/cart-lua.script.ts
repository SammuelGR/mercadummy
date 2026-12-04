// cart-add: checks the stock and adds in a single operation.
// Returns {1, updated quantity} or, when the stock is exceeded, {0, current quantity}.
export const cartAddScript = `
  local current = tonumber(redis.call('HGET', KEYS[1], ARGV[1]) or '0')
  local updated = current + tonumber(ARGV[2])
  if updated > tonumber(ARGV[3]) then
    return {0, current}
  end
  redis.call('HSET', KEYS[1], ARGV[1], updated)
  redis.call('EXPIRE', KEYS[1], ARGV[4])
  return {1, updated}
`;

// cart-set: replaces the quantity only if the item is still in the cart, so a delayed change does not
// recreate a removed item. Returns 1, or 0 when the item is not in the cart.
export const cartSetScript = `
  if redis.call('HEXISTS', KEYS[1], ARGV[1]) == 0 then
    return 0
  end
  redis.call('HSET', KEYS[1], ARGV[1], ARGV[2])
  redis.call('EXPIRE', KEYS[1], ARGV[3])
  return 1
`;

// cart-checkout-cleanup: removes each purchased item only if its quantity is still the purchased one, so items
// added or changed during checkout are kept. Does not renew the expiration. Returns the number of items removed.
export const cartCheckoutCleanupScript = `
  local removed = 0
  for i = 1, #ARGV, 2 do
    if redis.call('HGET', KEYS[1], ARGV[i]) == ARGV[i + 1] then
      removed = removed + redis.call('HDEL', KEYS[1], ARGV[i])
    end
  end
  return removed
`;
