import { showToast } from '../../ui/notifications/toast';

export interface ArtChallenge {
  id: string;
  title: string;
  instruction: string;
}

/**
 * The challenge count and completion scoring are deliberately not invented:
 * both remain open decisions in the approved project plan.
 */
export class ArtChallenges {
  get availableChallenges(): ArtChallenge[] {
    return [];
  }

  openChallengeList(): void {
    showToast('تحديات الرسم لسه بنحدد عددها وطريقة تقييمها.');
  }

  canUnlockNext(): boolean {
    return false;
  }
}
