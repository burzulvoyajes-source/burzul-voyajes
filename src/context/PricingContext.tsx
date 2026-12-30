import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PACKAGES, TourPackage } from '../data/voyajesData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isBootstrappedAdmin,
  OperationType,
} from '../lib/firebase';

export type SeasonTag = 'Normal' | 'Peak Season' | 'Snow Season';
export type PriceUnit = 'per person' | 'per couple';

export interface LivePackageRate {
  slug: string;
  priceAmount: number;
  priceUnit: PriceUnit;
  onRequest: boolean;
  seasonTag: SeasonTag;
  customNote: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface PricingSettings {
  activeSeason: SeasonTag;
  hotelHikePercent: number;
  cabHikePercent: number;
  mealHikePercent: number;
  snowBannerNote: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export const DEFAULT_PACKAGE_RATES: Record<string, Omit<LivePackageRate, 'updatedAt' | 'updatedBy'>> = {
  'classic-kashmir': {
    slug: 'classic-kashmir',
    priceAmount: 16999,
    priceUnit: 'per person',
    onRequest: false,
    seasonTag: 'Normal',
    customNote: '',
  },
  'kashmir-honeymoon-retreat': {
    slug: 'kashmir-honeymoon-retreat',
    priceAmount: 39999,
    priceUnit: 'per couple',
    onRequest: false,
    seasonTag: 'Normal',
    customNote: '',
  },
  'gulmarg-snow-escape': {
    slug: 'gulmarg-snow-escape',
    priceAmount: 15499,
    priceUnit: 'per person',
    onRequest: false,
    seasonTag: 'Snow Season',
    customNote: '',
  },
  'pahalgam-lidder-valley': {
    slug: 'pahalgam-lidder-valley',
    priceAmount: 13999,
    priceUnit: 'per person',
    onRequest: false,
    seasonTag: 'Normal',
    customNote: '',
  },
  'kashmir-grand-family-circuit': {
    slug: 'kashmir-grand-family-circuit',
    priceAmount: 21499,
    priceUnit: 'per person',
    onRequest: false,
    seasonTag: 'Normal',
    customNote: '',
  },
  'sonamarg-ladakh-overland': {
    slug: 'sonamarg-ladakh-overland',
    priceAmount: 29999,
    priceUnit: 'per person',
    onRequest: false,
    seasonTag: 'Peak Season',
    customNote: '',
  },
  'gurez-valley-escape': {
    slug: 'gurez-valley-escape',
    priceAmount: 0,
    priceUnit: 'per person',
    onRequest: true,
    seasonTag: 'Normal',
    customNote: '',
  },
};

export const DEFAULT_PRICING_SETTINGS: PricingSettings = {
  activeSeason: 'Normal',
  hotelHikePercent: 0,
  cabHikePercent: 0,
  mealHikePercent: 0,
  snowBannerNote: '',
};

export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function formatRateLabel(rate: Pick<LivePackageRate, 'priceAmount' | 'priceUnit' | 'onRequest'>): string {
  if (rate.onRequest || rate.priceAmount <= 0) {
    return 'Price on request';
  }
  return `From ${formatInr(rate.priceAmount)} ${rate.priceUnit}`;
}

export interface EnquirySubmissionPayload {
  name: string;
  phone: string;
  email?: string;
  destination: string;
  hotelCategory?: string;
  vehicle?: string;
  travelDate?: string;
  guests: string;
  message?: string;
  source: 'hero-form' | 'contact-form';
}

export async function submitEnquiryToFirestore(payload: EnquirySubmissionPayload): Promise<void> {
  const cleanId = `enq-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `enquiries/${cleanId}`;
  try {
    await setDoc(doc(db, 'enquiries', cleanId), {
      name: payload.name.trim().slice(0, 100),
      phone: payload.phone.trim().slice(0, 30),
      email: (payload.email ?? '').trim().slice(0, 120),
      destination: payload.destination.trim().slice(0, 120) || 'Custom Kashmir Trip',
      hotelCategory: (payload.hotelCategory ?? '').trim().slice(0, 80),
      vehicle: (payload.vehicle ?? '').trim().slice(0, 80),
      travelDate: (payload.travelDate ?? '').trim().slice(0, 30),
      guests: (payload.guests.trim() || '2').slice(0, 20),
      message: (payload.message ?? '').trim().slice(0, 600),
      source: payload.source,
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Log structured error without blocking the visitor's instant WhatsApp launch
    try {
      handleFirestoreError(error, OperationType.CREATE, path);
    } catch {
      // Swallow after logging so WhatsApp redirect always proceeds smoothly
    }
  }
}

interface PricingContextValue {
  packages: TourPackage[];
  ratesMap: Record<string, LivePackageRate>;
  settings: PricingSettings;
  pricingLoaded: boolean;
  pricingError: string | null;
  refreshPricing: () => Promise<void>;
  getPackageBySlug: (slug: string) => TourPackage | undefined;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const PricingContext = createContext<PricingContextValue | null>(null);

export function PricingProvider({ children }: { children: React.ReactNode }) {
  const [ratesMap, setRatesMap] = useState<Record<string, LivePackageRate>>(() => {
    const initial: Record<string, LivePackageRate> = {};
    for (const key of Object.keys(DEFAULT_PACKAGE_RATES)) {
      initial[key] = { ...DEFAULT_PACKAGE_RATES[key] };
    }
    return initial;
  });
  const [settings, setSettings] = useState<PricingSettings>(DEFAULT_PRICING_SETTINGS);
  const [pricingLoaded, setPricingLoaded] = useState(false);
  const [pricingError, setPricingError] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const refreshPricing = useCallback(async () => {
    setPricingError(null);
    try {
      const [rateSnaps, settingsResult] = await Promise.all([
        Promise.all(PACKAGES.map((pkg) => getDoc(doc(db, 'packageRates', pkg.slug)))),
        getDoc(doc(db, 'pricingSettings', 'current')).catch(() => null),
      ]);

      setRatesMap((prev) => {
        const next: Record<string, LivePackageRate> = { ...prev };
        for (const docSnap of rateSnaps) {
          if (!docSnap.exists()) continue;
          const d = docSnap.data();
          if (
            typeof d.slug === 'string' &&
            typeof d.priceAmount === 'number' &&
            (d.priceUnit === 'per person' || d.priceUnit === 'per couple') &&
            typeof d.onRequest === 'boolean'
          ) {
            next[d.slug] = {
              slug: d.slug,
              priceAmount: d.priceAmount,
              priceUnit: d.priceUnit,
              onRequest: d.onRequest,
              seasonTag:
                d.seasonTag === 'Peak Season' || d.seasonTag === 'Snow Season'
                  ? d.seasonTag
                  : 'Normal',
              customNote: typeof d.customNote === 'string' ? d.customNote : '',
              updatedAt: d.updatedAt,
              updatedBy: typeof d.updatedBy === 'string' ? d.updatedBy : undefined,
            };
          }
        }
        return next;
      });

      if (settingsResult && settingsResult.exists()) {
        const s = settingsResult.data();
        setSettings({
          activeSeason:
            s.activeSeason === 'Peak Season' || s.activeSeason === 'Snow Season'
              ? s.activeSeason
              : 'Normal',
          hotelHikePercent: typeof s.hotelHikePercent === 'number' ? s.hotelHikePercent : 0,
          cabHikePercent: typeof s.cabHikePercent === 'number' ? s.cabHikePercent : 0,
          mealHikePercent: typeof s.mealHikePercent === 'number' ? s.mealHikePercent : 0,
          snowBannerNote: typeof s.snowBannerNote === 'string' ? s.snowBannerNote : '',
          updatedAt: s.updatedAt,
          updatedBy: typeof s.updatedBy === 'string' ? s.updatedBy : undefined,
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setPricingError(message);
      console.warn('Using default package rates (could not fetch live Firestore rates):', error);
    } finally {
      setPricingLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refreshPricing();
  }, [refreshPricing]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (isBootstrappedAdmin(nextUser)) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      if (nextUser.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdmin(adminDoc.exists());
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const packages = useMemo<TourPackage[]>(() => {
    return PACKAGES.map((pkg) => {
      const live = ratesMap[pkg.slug];
      if (!live) return pkg;
      const newLabel = formatRateLabel(live);
      const parts = pkg.subtitle.split('•');
      const rest = parts.length > 1 ? parts.slice(1).join('•').trim() : pkg.subtitle;
      const noteSuffix = live.customNote.trim() ? ` • ${live.customNote.trim()}` : '';
      return {
        ...pkg,
        priceLabel: newLabel,
        subtitle: `${newLabel}${noteSuffix} • ${rest}`,
      };
    });
  }, [ratesMap]);

  const getPackageBySlug = useCallback(
    (slug: string) => packages.find((p) => p.slug === slug),
    [packages],
  );

  const value = useMemo<PricingContextValue>(
    () => ({
      packages,
      ratesMap,
      settings,
      pricingLoaded,
      pricingError,
      refreshPricing,
      getPackageBySlug,
      authReady,
      user,
      isAdmin,
      signInWithGoogle,
      signOutUser,
    }),
    [
      packages,
      ratesMap,
      settings,
      pricingLoaded,
      pricingError,
      refreshPricing,
      getPackageBySlug,
      authReady,
      user,
      isAdmin,
      signInWithGoogle,
      signOutUser,
    ],
  );

  return <PricingContext.Provider value={value}>{children}</PricingContext.Provider>;
}

export function usePricing(): PricingContextValue {
  const ctx = useContext(PricingContext);
  if (!ctx) {
    throw new Error('usePricing must be used inside PricingProvider');
  }
  return ctx;
}
