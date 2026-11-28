import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { VouchConsentClient } from '../client/vanilla.js';
import { ConsentNotice, IndianLanguageCode, VouchClientOptions } from '../types.js';

export interface ConsentContextValue {
  client: VouchConsentClient;
  notice: ConsentNotice | null;
  consents: Record<string, boolean>;
  locale: IndianLanguageCode;
  setLocale: (locale: IndianLanguageCode) => void;
  grantConsent: (purposeId: string) => Promise<void>;
  withdrawConsent: (purposeId: string) => Promise<void>;
  hasConsent: (purposeId: string) => boolean;
  isLoading: boolean;
  isMinor: boolean;
  setMinorStatus: (isMinor: boolean, guardianRef?: string) => void;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

export interface ConsentProviderProps extends VouchClientOptions {
  children: ReactNode;
  initialNotice?: ConsentNotice;
}

export const ConsentProvider: React.FC<ConsentProviderProps> = ({
  children,
  publishableKey,
  apiUrl,
  userId,
  locale = 'en',
  isMinor = false,
  guardianRef,
  initialNotice
}) => {
  const [currentLocale, setCurrentLocale] = useState<IndianLanguageCode>(locale);
  const [notice, setNotice] = useState<ConsentNotice | null>(initialNotice || null);
  const [consents, setConsents] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState<boolean>(!initialNotice);
  const [minorStatus, setMinorStatusState] = useState<boolean>(isMinor);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const client = useMemo(() => {
    return new VouchConsentClient({
      publishableKey,
      apiUrl,
      userId,
      locale: currentLocale,
      isMinor: minorStatus,
      guardianRef
    });
  }, [publishableKey, apiUrl, userId]);

  useEffect(() => {
    client.setLocale(currentLocale);
  }, [client, currentLocale]);

  useEffect(() => {
    let mounted = true;
    if (!initialNotice) {
      setIsLoading(true);
      client
        .fetchNotice()
        .then(n => {
          if (mounted) {
            setNotice(n);
            setIsLoading(false);
          }
        })
        .catch(() => {
          if (mounted) setIsLoading(false);
        });
    }

    const unsub = client.on('consentChange', ({ purposeId, granted }) => {
      setConsents(prev => ({ ...prev, [purposeId]: granted }));
    });

    return () => {
      mounted = false;
      unsub();
    };
  }, [client, initialNotice]);

  const grantConsent = async (purposeId: string) => {
    await client.grantConsent(purposeId);
    setConsents(prev => ({ ...prev, [purposeId]: true }));
  };

  const withdrawConsent = async (purposeId: string) => {
    await client.withdrawConsent(purposeId);
    setConsents(prev => ({ ...prev, [purposeId]: false }));
  };

  const hasConsent = (purposeId: string): boolean => {
    return !!consents[purposeId];
  };

  const setMinorStatus = (minor: boolean, guardian?: string) => {
    setMinorStatusState(minor);
    client.setMinorStatus(minor, guardian);
  };

  const value: ConsentContextValue = {
    client,
    notice,
    consents,
    locale: currentLocale,
    setLocale: setCurrentLocale,
    grantConsent,
    withdrawConsent,
    hasConsent,
    isLoading,
    isMinor: minorStatus,
    setMinorStatus,
    isModalOpen,
    openModal: () => setIsModalOpen(true),
    closeModal: () => setIsModalOpen(false)
  };

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
};

export function useConsent(): ConsentContextValue {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    throw new Error('useConsent() must be used within a <ConsentProvider>');
  }
  return ctx;
}
