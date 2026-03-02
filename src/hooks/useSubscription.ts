import { useState, useEffect } from 'react';
import { checkSubscription } from '../services/subscription';
import { useAuth } from './useAuth';
import type { SubscriptionStatus } from '../types';

export const useSubscription = () => {
  const { instituteId } = useAuth();
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [daysLeft, setDaysLeft] = useState<number | undefined>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const check = async () => {
      if (!instituteId) return;
      try {
        const result = await checkSubscription(instituteId);
        setStatus(result.status);
        setIsActive(result.isActive);
        setDaysLeft(result.daysLeft);
      } catch (error) {
        console.error('Subscription check failed:', error);
      } finally {
        setLoading(false);
      }
    };

    check();
  }, [instituteId]);

  return { status, isActive, daysLeft, loading };
};
