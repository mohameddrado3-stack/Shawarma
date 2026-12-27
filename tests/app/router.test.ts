import { describe, expect, it, vi } from 'vitest';
import { Router } from '../../src/app/router';

describe('Router', () => {
  it('starts at the home route', () => {
    const router = new Router();
    expect(router.getRoute()).toEqual({ name: 'home' });
  });

  it('notifies subscribers with complete game and stage parameters', () => {
    const router = new Router();
    const listener = vi.fn();
    router.subscribe(listener);

    router.navigate({ name: 'game', gameId: 'memory-garden', stage: 19, mode: 'timed' });

    expect(router.getRoute()).toEqual({
      name: 'game',
      gameId: 'memory-garden',
      stage: 19,
      mode: 'timed'
    });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(router.getRoute());
  });

  it('stops notifying a listener after unsubscribe', () => {
    const router = new Router();
    const listener = vi.fn();
    const unsubscribe = router.subscribe(listener);

    router.navigate({ name: 'settings' });
    unsubscribe();
    router.home();

    expect(listener).toHaveBeenCalledTimes(1);
    expect(router.getRoute()).toEqual({ name: 'home' });
  });

  it('resets all route parameters when returning home', () => {
    const router = new Router();
    router.navigate({ name: 'game', gameId: 'arrow-puzzle', stage: 20 });
    router.home();

    expect(router.getRoute()).toEqual({ name: 'home' });
  });
});
