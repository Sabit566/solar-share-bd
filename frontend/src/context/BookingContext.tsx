// src/context/SubscriptionContext.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';

type SubscriptionTemp = {
  tempId: string;
  listingId: string;
  date: string;
  startTime: string;
  endTime: string;
  systemId?: string;
};

type SubscriptionContextType = {
  subscription?: SubscriptionTemp;
  setSubscription: (b: SubscriptionTemp) => void;
  clearSubscription: () => void;
};

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [subscription, setSubscriptionState] = useState<SubscriptionTemp | undefined>(undefined);

  const setSubscription = (b: SubscriptionTemp) => setSubscriptionState(b);
  const clearSubscription = () => setSubscriptionState(undefined);

  return (
    <SubscriptionContext.Provider value={{ subscription, setSubscription, clearSubscription }}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = (): SubscriptionContextType => {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error('useSubscription must be used within SubscriptionProvider');
  return ctx;
};
