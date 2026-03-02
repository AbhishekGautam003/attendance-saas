import { getInstitute, updateInstitute } from './institutes';
import type { SubscriptionStatus } from '../types';

export interface SubscriptionCheck {
  status: SubscriptionStatus;
  isActive: boolean;
  daysLeft?: number;
}

export const checkSubscription = async (instituteId: string): Promise<SubscriptionCheck> => {
  const institute = await getInstitute(instituteId);
  if (!institute) {
    throw new Error('Institute not found');
  }

  const now = new Date();
  const { subscriptionStatus, trialEndsAt } = institute;

  if (subscriptionStatus === 'active') {
    return { status: 'active', isActive: true };
  }

  if (subscriptionStatus === 'trial') {
    const trialEnd = new Date(trialEndsAt);
    if (now > trialEnd) {
      // Trial has expired — update status in Firestore
      await updateInstitute(instituteId, { subscriptionStatus: 'expired' });
      return { status: 'expired', isActive: false };
    }
    const daysLeft = Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return { status: 'trial', isActive: true, daysLeft };
  }

  return { status: 'expired', isActive: false };
};

// ---- Mock Stripe Integration ----

/**
 * In production, this would call a backend/Cloud Function to create a
 * Stripe Checkout session and return the session URL.
 */
export const createCheckoutSession = async (_instituteId: string): Promise<string> => {
  console.log('[Mock Stripe] Creating checkout session...');
  return 'https://checkout.stripe.com/mock-session';
};

/**
 * Called after successful payment to activate the subscription.
 */
export const activateSubscription = async (instituteId: string): Promise<void> => {
  await updateInstitute(instituteId, { subscriptionStatus: 'active' as SubscriptionStatus });
};
