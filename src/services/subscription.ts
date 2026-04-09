import { getInstitute, updateInstitute } from './institutes';
import type { SubscriptionStatus } from '../types';

export interface SubscriptionCheck {
  status: SubscriptionStatus;
  isActive: boolean;
  daysLeft?: number;
}

export const checkSubscription = async (instituteId: string): Promise<SubscriptionCheck> => {
  // All institutes get 1-year free trial with no expiration
  return { status: 'active', isActive: true };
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
