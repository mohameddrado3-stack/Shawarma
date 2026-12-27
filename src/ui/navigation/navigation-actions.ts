import type { GameId } from '../../data/games';
import type { Router } from '../../app/router';

export function navigateHome(router: Router): void {
  router.home();
}

export function openGame(router: Router, gameId: GameId): void {
  router.navigate({ name: 'game', gameId });
}

export function openGameStages(router: Router, gameId: GameId): void {
  router.navigate({ name: 'stages', gameId });
}

export function openSettings(router: Router): void {
  router.navigate({ name: 'settings' });
}