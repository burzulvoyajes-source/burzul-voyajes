import {
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Inbox,
  LogIn,
  LogOut,
  MessageCircle,
  Phone,
  RefreshCw,
  Save,
  ShieldAlert,
  Snowflake,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import PageMeta from '../components/PageMeta';
import {
  DEFAULT_PACKAGE_RATES,
  formatInr,
  formatRateLabel,
  LivePackageRate,
  PriceUnit,
  SeasonTag,
  usePricing,
} from '../context/PricingContext';
import { BRAND, PACKAGES } from '../data/voyajesData';
import {
  ADMIN_EMAILS,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

type AdminTab = 'rates' | 'calculator' | 'enquiries';
type EnquiryStatus = 'new' | 'contacted' | 'booked' | 'closed';

interface EnquiryRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  destination: string;
  hotelCategory: string;
  vehicle: string;
  travelDate: string;
  guests: string;
  message: string;
  source: string;
  status: EnquiryStatus;
  createdAtLabel: string;
}

interface CostingSheetState {
  slug: string;
  nights: number;
  hotelPerNight: number;
  mealPerPersonPerDay: number;
  cabPerDay: number;
  extrasTotal: number;
  guests: number;
  marginPercent: number;
  priceUnit: PriceUnit;
  applySeasonHikes: boolean;
}

const SEASON_PRESETS: Record<SeasonTag, { hotel: number; cab: number; meal: number; note: string }> = {
  Normal: { hotel: 0, cab: 0, meal: 0, note: '' },
  'Peak Season': {
    hotel: 15,
    cab: 10,
    meal: 10,
    note: 'Peak Season rates active — book early to lock room availability.',
  },
  'Snow Season': {
    hotel: 25,
    cab: 20,
    meal: 15,
    note: 'Snow Season rates active (Dec–Mar) — heating & winter cabs quoted as confirmed.',
  },
};

const DEFAULT_NIGHTS_BY_SLUG: Record<string, number> = {
  'classic-kashmir': 5,
  'kashmir-honeymoon-retreat': 5,
  'gulmarg-snow-escape': 3,
  'pahalgam-lidder-valley': 4,
  'kashmir-grand-family-circuit': 6,
  'sonamarg-ladakh-overland': 7,
  'gurez-valley-escape': 3,
};

function roundToSellingPrice(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0) return 0;
  // Clean travel-friendly rounding to nearest 100
  return Math.ceil(raw / 100) * 100;
}

export default function AdminPage() {
  const {
    packages,
    ratesMap,
    settings,
    refreshPricing,
    authReady,
    user,
    isAdmin,
    signInWithGoogle,
    signOutUser,
  } = usePricing();

  const [tab, setTab] = useState<AdminTab>('rates');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Editable Season Settings
  const [activeSeason, setActiveSeason] = useState<SeasonTag>(settings.activeSeason);
  const [hotelHikePercent, setHotelHikePercent] = useState<number>(settings.hotelHikePercent);
  const [cabHikePercent, setCabHikePercent] = useState<number>(settings.cabHikePercent);
  const [mealHikePercent, setMealHikePercent] = useState<number>(settings.mealHikePercent);
  const [snowBannerNote, setSnowBannerNote] = useState<string>(settings.snowBannerNote);

  // Editable Package Rates (guarded so saving 1 package doesn't overwrite unsaved edits on others)
  const [draftRates, setDraftRates] = useState<Record<string, LivePackageRate>>(() => {
    const initial: Record<string, LivePackageRate> = {};
    for (const pkg of PACKAGES) {
      initial[pkg.slug] = { ...(ratesMap[pkg.slug] ?? DEFAULT_PACKAGE_RATES[pkg.slug]) };
    }
    return initial;
  });
  const syncedPricingRef = useRef(false);

  // Costing Calculator state
  const [costing, setCosting] = useState<CostingSheetState>({
    slug: PACKAGES[0].slug,
    nights: 5,
    hotelPerNight: 3500,
    mealPerPersonPerDay: 600,
    cabPerDay: 2800,
    extrasTotal: 1500,
    guests: 2,
    marginPercent: 18,
    priceUnit: 'per person',
    applySeasonHikes: true,
  });
  const [copiedQuote, setCopiedQuote] = useState(false);

  // Enquiries Inbox state
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [enquiriesLoaded, setEnquiriesLoaded] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Sync local drafts once after initial Firestore fetch completes
  useEffect(() => {
    if (syncedPricingRef.current) return;
    setActiveSeason(settings.activeSeason);
    setHotelHikePercent(settings.hotelHikePercent);
    setCabHikePercent(settings.cabHikePercent);
    setMealHikePercent(settings.mealHikePercent);
    setSnowBannerNote(settings.snowBannerNote);
    const next: Record<string, LivePackageRate> = {};
    for (const pkg of PACKAGES) {
      const live = ratesMap[pkg.slug] ?? DEFAULT_PACKAGE_RATES[pkg.slug];
      next[pkg.slug] = { ...live };
    }
    setDraftRates(next);
    if (Object.values(ratesMap).some((r) => Boolean(r.updatedAt))) {
      syncedPricingRef.current = true;
    }
  }, [settings, ratesMap]);

  const showNotice = useCallback((type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((curr) => (curr?.text === text ? null : curr));
    }, 6000);
  }, []);

  // Load saved costing preset when switching package inside Calculator
  const loadSavedCosting = useCallback(async (slug: string) => {
    if (!isAdmin) return;
    try {
      const snap = await getDocs(query(collection(db, 'costingPresets'), limit(25)));
      const found = snap.docs.find((d) => d.id === slug);
      if (found) {
        const d = found.data();
        setCosting((prev) => ({
          ...prev,
          slug,
          nights: Number(d.nights) || DEFAULT_NIGHTS_BY_SLUG[slug] || 5,
          hotelPerNight: Number(d.hotelPerNight) || 3500,
          mealPerPersonPerDay: Number(d.mealPerPersonPerDay) || 600,
          cabPerDay: Number(d.cabPerDay) || 2800,
          extrasTotal: Number(d.extrasTotal) || 0,
          guests: Number(d.guests) || 2,
          marginPercent: Number(d.marginPercent) || 15,
          priceUnit: d.priceUnit === 'per couple' ? 'per couple' : 'per person',
        }));
      }
    } catch {
      // Ignore if none saved yet
    }
  }, [isAdmin]);

  const loadEnquiries = useCallback(async () => {
    if (!isAdmin) return;
    setBusyKey('load-enquiries');
    const path = 'enquiries';
    try {
      const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
      const snap = await getDocs(q);
      const list: EnquiryRecord[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        let dateStr = '';
        if (d.createdAt && typeof d.createdAt.toDate === 'function') {
          dateStr = d.createdAt.toDate().toLocaleString('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          });
        }
        return {
          id: docSnap.id,
          name: String(d.name ?? ''),
          phone: String(d.phone ?? ''),
          email: String(d.email ?? ''),
          destination: String(d.destination ?? ''),
          hotelCategory: String(d.hotelCategory ?? ''),
          vehicle: String(d.vehicle ?? ''),
          travelDate: String(d.travelDate ?? ''),
          guests: String(d.guests ?? ''),
          message: String(d.message ?? ''),
          source: String(d.source ?? ''),
          status:
            d.status === 'contacted' || d.status === 'booked' || d.status === 'closed'
              ? d.status
              : 'new',
          createdAtLabel: dateStr,
        };
      });
      setEnquiries(list);
      setEnquiriesLoaded(true);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        showNotice('err', 'Could not load enquiries. Please check your permissions.');
      }
    } finally {
      setBusyKey(null);
    }
  }, [isAdmin, showNotice]);

  useEffect(() => {
    if (isAdmin && tab === 'enquiries' && !enquiriesLoaded) {
      void loadEnquiries();
    }
  }, [isAdmin, tab, enquiriesLoaded, loadEnquiries]);

  const handleSaveSettings = async (override?: {
    activeSeason: SeasonTag;
    hotelHikePercent: number;
    cabHikePercent: number;
    mealHikePercent: number;
    snowBannerNote: string;
  }) => {
    if (!user || !isAdmin) return;
    const payload = override ?? {
      activeSeason,
      hotelHikePercent,
      cabHikePercent,
      mealHikePercent,
      snowBannerNote,
    };
    setBusyKey('settings');
    const path = 'pricingSettings/current';
    try {
      await setDoc(doc(db, 'pricingSettings', 'current'), {
        activeSeason: payload.activeSeason,
        hotelHikePercent: Math.min(200, Math.max(-50, Number(payload.hotelHikePercent) || 0)),
        cabHikePercent: Math.min(200, Math.max(-50, Number(payload.cabHikePercent) || 0)),
        mealHikePercent: Math.min(200, Math.max(-50, Number(payload.mealHikePercent) || 0)),
        snowBannerNote: payload.snowBannerNote.trim().slice(0, 180),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await refreshPricing();
      showNotice('ok', 'Season settings updated live across your website.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, path);
      } catch {
        showNotice('err', 'Failed to save season settings.');
      }
    } finally {
      setBusyKey(null);
    }
  };

  const applySeasonPreset = (season: SeasonTag) => {
    const preset = SEASON_PRESETS[season];
    setActiveSeason(season);
    setHotelHikePercent(preset.hotel);
    setCabHikePercent(preset.cab);
    setMealHikePercent(preset.meal);
    setSnowBannerNote(preset.note);
  };

  // Weighted seasonal hike factor: 50% Hotel + 30% Cab + 20% Meals
  const blendedHikePercent = Math.round(
    (Number(hotelHikePercent) || 0) * 0.5 +
      (Number(cabHikePercent) || 0) * 0.3 +
      (Number(mealHikePercent) || 0) * 0.2,
  );

  const handleApplyHikesToDraftAndSave = async () => {
    if (!user || !isAdmin) return;
    const multiplier = Math.max(0.5, 1 + blendedHikePercent / 100);
    const updatedDrafts: Record<string, LivePackageRate> = {};
    for (const pkg of PACKAGES) {
      const base = DEFAULT_PACKAGE_RATES[pkg.slug];
      const currentDraft = draftRates[pkg.slug] ?? base;
      const newAmount = base.onRequest
        ? 0
        : roundToSellingPrice(base.priceAmount * multiplier);
      updatedDrafts[pkg.slug] = {
        ...currentDraft,
        priceAmount: newAmount,
        seasonTag: activeSeason,
      };
    }
    setDraftRates(updatedDrafts);
    setBusyKey('apply-hikes');
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'pricingSettings', 'current'), {
        activeSeason,
        hotelHikePercent: Math.min(200, Math.max(-50, Number(hotelHikePercent) || 0)),
        cabHikePercent: Math.min(200, Math.max(-50, Number(cabHikePercent) || 0)),
        mealHikePercent: Math.min(200, Math.max(-50, Number(mealHikePercent) || 0)),
        snowBannerNote: snowBannerNote.trim().slice(0, 180),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      for (const pkg of PACKAGES) {
        const rate = updatedDrafts[pkg.slug];
        batch.set(doc(db, 'packageRates', pkg.slug), {
          slug: pkg.slug,
          priceAmount: Math.min(500000, Math.max(0, Math.round(Number(rate.priceAmount) || 0))),
          priceUnit: rate.priceUnit === 'per couple' ? 'per couple' : 'per person',
          onRequest: Boolean(rate.onRequest),
          seasonTag: activeSeason,
          customNote: (rate.customNote ?? '').trim().slice(0, 180),
          updatedAt: serverTimestamp(),
          updatedBy: user.uid,
        });
      }
      await batch.commit();
      await refreshPricing();
      syncedPricingRef.current = true;
      showNotice(
        'ok',
        `${activeSeason} (${blendedHikePercent >= 0 ? '+' : ''}${blendedHikePercent}%) applied to all package rates & saved live! Tap "View Website" to check.`,
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      try {
        handleFirestoreError(error, OperationType.WRITE, 'packageRates');
      } catch {
        showNotice('err', `Could not save hiked rates: ${msg}`);
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleResetBasePrices = () => {
    const next: Record<string, LivePackageRate> = {};
    for (const pkg of PACKAGES) {
      next[pkg.slug] = { ...DEFAULT_PACKAGE_RATES[pkg.slug] };
    }
    setActiveSeason('Normal');
    setHotelHikePercent(0);
    setCabHikePercent(0);
    setMealHikePercent(0);
    setSnowBannerNote('');
    setDraftRates(next);
    showNotice('ok', 'Base prices restored in the form — tap "Save All 7 Rates" to publish.');
  };

  const handleSaveSingleRate = async (slug: string, customRate?: LivePackageRate) => {
    if (!user || !isAdmin) return;
    const rate = customRate ?? draftRates[slug];
    if (!rate) return;
    setBusyKey(`rate-${slug}`);
    const path = `packageRates/${slug}`;
    try {
      const savedDoc: LivePackageRate = {
        slug,
        priceAmount: Math.min(500000, Math.max(0, Math.round(Number(rate.priceAmount) || 0))),
        priceUnit: rate.priceUnit === 'per couple' ? 'per couple' : 'per person',
        onRequest: Boolean(rate.onRequest),
        seasonTag:
          rate.seasonTag === 'Peak Season' || rate.seasonTag === 'Snow Season'
            ? rate.seasonTag
            : 'Normal',
        customNote: (rate.customNote ?? '').trim().slice(0, 180),
      };
      await setDoc(doc(db, 'packageRates', slug), {
        ...savedDoc,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      setDraftRates((prev) => ({ ...prev, [slug]: savedDoc }));
      await refreshPricing();
      showNotice(
        'ok',
        `Saved live: ${formatRateLabel(savedDoc)}. Tap "View Website" to verify!`,
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      try {
        handleFirestoreError(error, OperationType.WRITE, path);
      } catch {
        showNotice('err', `Could not save ${slug}: ${msg}`);
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveAllRates = async () => {
    if (!user || !isAdmin) return;
    setBusyKey('save-all');
    try {
      const batch = writeBatch(db);
      for (const pkg of PACKAGES) {
        const rate = draftRates[pkg.slug] ?? DEFAULT_PACKAGE_RATES[pkg.slug];
        batch.set(doc(db, 'packageRates', pkg.slug), {
          slug: pkg.slug,
          priceAmount: Math.min(500000, Math.max(0, Math.round(Number(rate.priceAmount) || 0))),
          priceUnit: rate.priceUnit === 'per couple' ? 'per couple' : 'per person',
          onRequest: Boolean(rate.onRequest),
          seasonTag: activeSeason,
          customNote: (rate.customNote ?? '').trim().slice(0, 180),
          updatedAt: serverTimestamp(),
          updatedBy: user.uid,
        });
      }
      await batch.commit();
      await refreshPricing();
      syncedPricingRef.current = true;
      showNotice('ok', 'All 7 package rates updated live! Tap "View Website" to check.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      try {
        handleFirestoreError(error, OperationType.WRITE, 'packageRates');
      } catch {
        showNotice('err', `Could not save all rates: ${msg}`);
      }
    } finally {
      setBusyKey(null);
    }
  };

  const updateDraftField = <K extends keyof LivePackageRate>(
    slug: string,
    key: K,
    value: LivePackageRate[K],
  ) => {
    setDraftRates((prev) => ({
      ...prev,
      [slug]: {
        ...(prev[slug] ?? DEFAULT_PACKAGE_RATES[slug]),
        [key]: value,
      },
    }));
  };

  // Costing calculations
  const calc = useMemo(() => {
    const guests = Math.max(1, Number(costing.guests) || 1);
    const nights = Math.max(1, Number(costing.nights) || 1);
    const days = nights + 1;
    const rooms = Math.ceil(guests / 2);

    const hFactor = costing.applySeasonHikes ? 1 + hotelHikePercent / 100 : 1;
    const cFactor = costing.applySeasonHikes ? 1 + cabHikePercent / 100 : 1;
    const mFactor = costing.applySeasonHikes ? 1 + mealHikePercent / 100 : 1;

    const totalHotel = Math.max(0, costing.hotelPerNight * hFactor * rooms * nights);
    const totalMeals = Math.max(0, costing.mealPerPersonPerDay * mFactor * guests * nights);
    const totalCab = Math.max(0, costing.cabPerDay * cFactor * days);
    const extras = Math.max(0, Number(costing.extrasTotal) || 0);

    const netCost = totalHotel + totalMeals + totalCab + extras;
    const marginAmount = netCost * (Math.max(0, costing.marginPercent) / 100);
    const totalSelling = netCost + marginAmount;

    const perPerson = roundToSellingPrice(totalSelling / guests);
    const perCouple = roundToSellingPrice((totalSelling / guests) * 2);

    return {
      days,
      rooms,
      totalHotel,
      totalMeals,
      totalCab,
      extras,
      netCost,
      marginAmount,
      totalSelling,
      perPerson,
      perCouple,
      recommendedUnitPrice: costing.priceUnit === 'per couple' ? perCouple : perPerson,
    };
  }, [costing, hotelHikePercent, cabHikePercent, mealHikePercent]);

  const handleSaveCostingSheet = async () => {
    if (!user || !isAdmin) return;
    const pkg = PACKAGES.find((p) => p.slug === costing.slug);
    if (!pkg) return;
    setBusyKey('save-costing');
    const path = `costingPresets/${costing.slug}`;
    try {
      await setDoc(doc(db, 'costingPresets', costing.slug), {
        slug: costing.slug,
        packageTitle: pkg.title.slice(0, 120),
        nights: Math.min(30, Math.max(1, Number(costing.nights) || 1)),
        hotelPerNight: Math.min(200000, Math.max(0, Number(costing.hotelPerNight) || 0)),
        mealPerPersonPerDay: Math.min(20000, Math.max(0, Number(costing.mealPerPersonPerDay) || 0)),
        cabPerDay: Math.min(100000, Math.max(0, Number(costing.cabPerDay) || 0)),
        extrasTotal: Math.min(200000, Math.max(0, Number(costing.extrasTotal) || 0)),
        guests: Math.min(40, Math.max(1, Number(costing.guests) || 2)),
        marginPercent: Math.min(100, Math.max(0, Number(costing.marginPercent) || 0)),
        calculatedPrice: Math.min(1000000, calc.recommendedUnitPrice),
        priceUnit: costing.priceUnit,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      showNotice('ok', 'Private costing sheet saved.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, path);
      } catch {
        showNotice('err', 'Could not save costing sheet.');
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleApplyCostingToLive = async () => {
    const existingRate = draftRates[costing.slug] ?? DEFAULT_PACKAGE_RATES[costing.slug];
    const nextRate: LivePackageRate = {
      ...existingRate,
      priceAmount: calc.recommendedUnitPrice,
      priceUnit: costing.priceUnit,
      onRequest: false,
      seasonTag: activeSeason,
    };
    await handleSaveSingleRate(costing.slug, nextRate);
  };

  const handleCopyQuote = async () => {
    const pkg = PACKAGES.find((p) => p.slug === costing.slug);
    const text = [
      `*${BRAND.name} — Quote (${activeSeason})*`,
      `Package: ${pkg?.title ?? costing.slug}`,
      `Guests: ${costing.guests} (${costing.nights} Nights / ${calc.days} Days)`,
      `Rate: ${formatInr(calc.recommendedUnitPrice)} ${costing.priceUnit}`,
      `Meals: as per confirmed plan`,
      `Call/WhatsApp: ${BRAND.phonePrimary}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedQuote(true);
      window.setTimeout(() => setCopiedQuote(false), 2500);
    } catch {
      showNotice('err', 'Could not copy to clipboard.');
    }
  };

  const handleUpdateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    const path = `enquiries/${id}`;
    try {
      await updateDoc(doc(db, 'enquiries', id), { status });
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      showNotice('ok', `Status updated to ${status}.`);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch {
        showNotice('err', 'Could not update enquiry status.');
      }
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    const path = `enquiries/${id}`;
    try {
      await deleteDoc(doc(db, 'enquiries', id));
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      setConfirmDeleteId(null);
      showNotice('ok', 'Enquiry deleted.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch {
        showNotice('err', 'Could not delete enquiry.');
      }
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch {
      showNotice('err', 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.');
    }
  };

  return (
    <main className="flex-1 bg-surface-container-low py-8 md:py-12 px-4 sm:px-6">
      <PageMeta
        title="Admin Rate Manager — Burzul Voyajes"
        description="Private Burzul Voyajes admin dashboard for managing live Kashmir seasonal package prices, costing sheets, and enquiries."
      />

      <div className="mx-auto max-w-5xl flex flex-col gap-6">
        {/* Header Card */}
        <div className="rounded-2xl bg-navy text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="bg-white rounded-xl p-1.5 shrink-0">
              <img src={BRAND.logo} alt={BRAND.logoAlt} className="h-12 w-auto object-contain" />
            </div>
            <div>
              <h1 className="font-headline text-headline-md text-white leading-tight">
                Admin Rate Manager
              </h1>
              <p className="font-body text-body-sm text-white/80">
                Change seasonal Kashmir prices live & calculate exact package costing
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-gold text-navy hover:bg-gold/90 px-4 py-2 font-label text-label-sm transition-colors"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>View Website</span>
            </Link>
            {user && (
              <>
                <span className="font-body text-body-sm text-white/85 hidden md:inline">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-4 py-2 font-label text-label-sm text-white transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Auth Gate */}
        {!authReady ? (
          <div className="rounded-2xl bg-white border border-outline-variant/70 p-10 text-center font-body text-body-md text-on-surface-variant">
            Checking admin sign-in...
          </div>
        ) : !user ? (
          <div className="rounded-2xl bg-white border border-outline-variant/70 p-8 sm:p-12 text-center flex flex-col items-center gap-4 shadow-xs">
            <h2 className="font-headline text-headline-md text-navy">Sign in to manage rates</h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              Only authorized Burzul Voyajes Google accounts can edit live package prices, use the
              private costing calculator, or view saved enquiries.
            </p>
            <button
              type="button"
              onClick={() => void handleSignIn()}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-7 py-3 font-label text-label-lg hover:bg-gold/90 transition-colors cursor-pointer shadow-xs"
            >
              <LogIn className="h-5 w-5" aria-hidden="true" />
              <span>Sign in with Google</span>
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="rounded-2xl bg-white border border-error/40 p-8 text-center flex flex-col items-center gap-3">
            <ShieldAlert className="h-10 w-10 text-error" aria-hidden="true" />
            <h2 className="font-headline text-headline-md text-navy">Access restricted</h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              Signed in as <strong>{user.email}</strong>, which is not an authorized admin email (
              {ADMIN_EMAILS.join(', ')}).
            </p>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="rounded-full bg-navy text-white px-6 py-2.5 font-label text-label-md hover:bg-royal-blue transition-colors cursor-pointer"
            >
              Switch Account
            </button>
          </div>
        ) : (
          <>
            {/* Status Notice */}
            {notice && (
              <div
                role="status"
                className={`rounded-xl px-4 py-3 font-label text-label-md flex items-center gap-2 ${
                  notice.type === 'ok'
                    ? 'bg-success/10 text-navy border border-success/40'
                    : 'bg-error/10 text-error border border-error/40'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{notice.text}</span>
              </div>
            )}

            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTab('rates')}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors cursor-pointer ${
                  tab === 'rates'
                    ? 'bg-navy text-white'
                    : 'bg-white border border-outline-variant text-navy hover:bg-soft-slate'
                }`}
              >
                <Snowflake className="h-4 w-4" aria-hidden="true" />
                <span>Daily Rates</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('calculator')}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors cursor-pointer ${
                  tab === 'calculator'
                    ? 'bg-navy text-white'
                    : 'bg-white border border-outline-variant text-navy hover:bg-soft-slate'
                }`}
              >
                <Calculator className="h-4 w-4" aria-hidden="true" />
                <span>Costing Calculator</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('enquiries')}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-md transition-colors cursor-pointer ${
                  tab === 'enquiries'
                    ? 'bg-navy text-white'
                    : 'bg-white border border-outline-variant text-navy hover:bg-soft-slate'
                }`}
              >
                <Inbox className="h-4 w-4" aria-hidden="true" />
                <span>Enquiries Inbox</span>
              </button>
            </div>

            {/* TAB 1: DAILY RATES */}
            {tab === 'rates' && (
              <div className="flex flex-col gap-6">
                {/* Season Switch & Hike Controls */}
                <section className="rounded-2xl bg-white border border-outline-variant/70 p-5 sm:p-6 flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-title text-title-lg text-navy">
                        Season & Daily Hike Controls
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Tap a season preset or adjust Hotel, Cab & Meal hike percentages used by
                        your Costing Calculator.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(['Normal', 'Peak Season', 'Snow Season'] as SeasonTag[]).map((season) => (
                        <button
                          key={season}
                          type="button"
                          onClick={() => applySeasonPreset(season)}
                          className={`rounded-full px-4 py-1.5 font-label text-label-sm transition-colors cursor-pointer ${
                            activeSeason === season
                              ? 'bg-gold text-navy shadow-xs'
                              : 'bg-soft-slate text-navy hover:bg-surface-container-high'
                          }`}
                        >
                          {season}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                      Hotel Hike (%)
                      <input
                        type="number"
                        min={-50}
                        max={200}
                        value={hotelHikePercent}
                        onChange={(e) => setHotelHikePercent(Number(e.target.value))}
                        className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface tabular-nums focus:border-navy focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                      Cab Hike (%)
                      <input
                        type="number"
                        min={-50}
                        max={200}
                        value={cabHikePercent}
                        onChange={(e) => setCabHikePercent(Number(e.target.value))}
                        className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface tabular-nums focus:border-navy focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                      Meal Hike (%)
                      <input
                        type="number"
                        min={-50}
                        max={200}
                        value={mealHikePercent}
                        onChange={(e) => setMealHikePercent(Number(e.target.value))}
                        className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface tabular-nums focus:border-navy focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                    Optional Seasonal Banner Note (shown at top of Home page)
                    <input
                      type="text"
                      maxLength={180}
                      value={snowBannerNote}
                      onChange={(e) => setSnowBannerNote(e.target.value)}
                      placeholder="Leave empty to hide, e.g. Snow Season rates active (Dec–Mar)"
                      className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface focus:border-navy focus:outline-none"
                    />
                  </label>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={busyKey === 'apply-hikes'}
                      onClick={() => void handleApplyHikesToDraftAndSave()}
                      className="inline-flex items-center gap-2 rounded-full bg-gold text-navy px-5 py-2.5 font-label text-label-md hover:bg-gold/90 disabled:opacity-60 transition-colors cursor-pointer shadow-xs"
                    >
                      <Snowflake className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {busyKey === 'apply-hikes'
                          ? 'Applying...'
                          : `Apply Hikes (${blendedHikePercent >= 0 ? '+' : ''}${blendedHikePercent}%) to All Rates`}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={busyKey === 'settings'}
                      onClick={() => void handleSaveSettings()}
                      className="inline-flex items-center gap-2 rounded-full bg-navy text-white px-5 py-2.5 font-label text-label-md hover:bg-royal-blue disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>{busyKey === 'settings' ? 'Saving...' : 'Save Banner & Hikes Only'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetBasePrices}
                      className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-white text-navy px-4 py-2.5 font-label text-label-sm hover:bg-soft-slate transition-colors cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset Base Prices</span>
                    </button>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Blended hike uses 50% Hotel + 30% Cab + 20% Meal against your normal base
                    rates. Saved rates update this site immediately (push to GitHub once so{' '}
                    <strong>burzulvoyajes.netlify.app</strong> gets this Admin system too).
                  </p>
                </section>

                {/* Live Package Rates Editor */}
                <section className="rounded-2xl bg-white border border-outline-variant/70 p-5 sm:p-6 flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-title text-title-lg text-navy">Live Package Prices</h2>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Every change updates your live website instantly.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyKey === 'save-all'}
                      onClick={() => void handleSaveAllRates()}
                      className="inline-flex items-center gap-2 rounded-full bg-gold text-navy px-5 py-2.5 font-label text-label-md hover:bg-gold/90 disabled:opacity-60 transition-colors cursor-pointer shadow-xs"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>{busyKey === 'save-all' ? 'Saving All...' : 'Save All 7 Rates'}</span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-4">
                    {packages.map((pkg) => {
                      const draft = draftRates[pkg.slug] ?? DEFAULT_PACKAGE_RATES[pkg.slug];
                      const preview = formatRateLabel(draft);
                      return (
                        <article
                          key={pkg.slug}
                          className="rounded-xl bg-surface-container-low border border-outline-variant/60 p-4 flex flex-col gap-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h3 className="font-title text-title-md text-navy">{pkg.title}</h3>
                              <p className="font-label text-label-sm text-royal-blue">
                                Live preview: {preview}
                              </p>
                            </div>
                            <label className="inline-flex items-center gap-2 font-label text-label-sm text-navy cursor-pointer bg-white px-3 py-1.5 rounded-full border border-outline-variant">
                              <input
                                type="checkbox"
                                checked={draft.onRequest}
                                onChange={(e) =>
                                  updateDraftField(pkg.slug, 'onRequest', e.target.checked)
                                }
                                className="accent-navy h-4 w-4"
                              />
                              <span>Price on request</span>
                            </label>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                            <label className="sm:col-span-3 flex flex-col gap-1 font-label text-label-sm text-navy">
                              Starting Price (₹)
                              <input
                                type="number"
                                min={0}
                                max={500000}
                                disabled={draft.onRequest}
                                value={draft.priceAmount}
                                onChange={(e) =>
                                  updateDraftField(
                                    pkg.slug,
                                    'priceAmount',
                                    Math.max(0, Number(e.target.value) || 0),
                                  )
                                }
                                className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-md text-on-surface tabular-nums disabled:opacity-50 focus:border-navy focus:outline-none"
                              />
                            </label>
                            <label className="sm:col-span-3 flex flex-col gap-1 font-label text-label-sm text-navy">
                              Unit
                              <select
                                value={draft.priceUnit}
                                onChange={(e) =>
                                  updateDraftField(
                                    pkg.slug,
                                    'priceUnit',
                                    e.target.value === 'per couple' ? 'per couple' : 'per person',
                                  )
                                }
                                className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm text-on-surface focus:border-navy focus:outline-none"
                              >
                                <option value="per person">per person</option>
                                <option value="per couple">per couple</option>
                              </select>
                            </label>
                            <label className="sm:col-span-4 flex flex-col gap-1 font-label text-label-sm text-navy">
                              Short Note (optional)
                              <input
                                type="text"
                                maxLength={180}
                                value={draft.customNote}
                                onChange={(e) =>
                                  updateDraftField(pkg.slug, 'customNote', e.target.value)
                                }
                                placeholder="e.g. Snow weekend rate"
                                className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm text-on-surface focus:border-navy focus:outline-none"
                              />
                            </label>
                            <div className="sm:col-span-2">
                              <button
                                type="button"
                                disabled={busyKey === `rate-${pkg.slug}`}
                                onClick={() => void handleSaveSingleRate(pkg.slug)}
                                className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full bg-navy text-white px-4 py-2 font-label text-label-sm hover:bg-royal-blue disabled:opacity-60 transition-colors cursor-pointer"
                              >
                                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{busyKey === `rate-${pkg.slug}` ? '...' : 'Save'}</span>
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 2: PRIVATE COSTING CALCULATOR */}
            {tab === 'calculator' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <section className="lg:col-span-7 rounded-2xl bg-white border border-outline-variant/70 p-5 sm:p-6 flex flex-col gap-4">
                  <div>
                    <h2 className="font-title text-title-lg text-navy">
                      Private Package Costing Calculator
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Internal only — customers never see your hotel costs or profit margin.
                    </p>
                  </div>

                  <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                    Select Package
                    <select
                      value={costing.slug}
                      onChange={(e) => {
                        const slug = e.target.value;
                        const def = DEFAULT_PACKAGE_RATES[slug];
                        setCosting((prev) => ({
                          ...prev,
                          slug,
                          nights: DEFAULT_NIGHTS_BY_SLUG[slug] ?? 5,
                          priceUnit: def?.priceUnit ?? 'per person',
                        }));
                        void loadSavedCosting(slug);
                      }}
                      className="rounded-lg border border-outline-variant bg-white px-3 py-2.5 font-body text-body-md text-on-surface focus:border-navy focus:outline-none"
                    >
                      {PACKAGES.map((pkg) => (
                        <option key={pkg.slug} value={pkg.slug}>
                          {pkg.title}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                      Nights ({costing.nights + 1} Days)
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={costing.nights}
                        onChange={(e) =>
                          setCosting((p) => ({ ...p, nights: Number(e.target.value) || 1 }))
                        }
                        className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-md tabular-nums focus:border-navy focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                      Guests ({calc.rooms} room{calc.rooms === 1 ? '' : 's'} twin sharing)
                      <input
                        type="number"
                        min={1}
                        max={40}
                        value={costing.guests}
                        onChange={(e) =>
                          setCosting((p) => ({ ...p, guests: Number(e.target.value) || 1 }))
                        }
                        className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-md tabular-nums focus:border-navy focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                      Hotel Rate / Room / Night (₹)
                      <input
                        type="number"
                        min={0}
                        value={costing.hotelPerNight}
                        onChange={(e) =>
                          setCosting((p) => ({ ...p, hotelPerNight: Number(e.target.value) || 0 }))
                        }
                        className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-md tabular-nums focus:border-navy focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                      Meal Cost / Person / Night (₹)
                      <input
                        type="number"
                        min={0}
                        value={costing.mealPerPersonPerDay}
                        onChange={(e) =>
                          setCosting((p) => ({
                            ...p,
                            mealPerPersonPerDay: Number(e.target.value) || 0,
                          }))
                        }
                        className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-md tabular-nums focus:border-navy focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                      Cab Rate / Day (₹)
                      <input
                        type="number"
                        min={0}
                        value={costing.cabPerDay}
                        onChange={(e) =>
                          setCosting((p) => ({ ...p, cabPerDay: Number(e.target.value) || 0 }))
                        }
                        className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-md tabular-nums focus:border-navy focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                      Extras Total (Shikara/Permits ₹)
                      <input
                        type="number"
                        min={0}
                        value={costing.extrasTotal}
                        onChange={(e) =>
                          setCosting((p) => ({ ...p, extrasTotal: Number(e.target.value) || 0 }))
                        }
                        className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-md tabular-nums focus:border-navy focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                      Profit Margin (%)
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={costing.marginPercent}
                        onChange={(e) =>
                          setCosting((p) => ({ ...p, marginPercent: Number(e.target.value) || 0 }))
                        }
                        className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-md tabular-nums focus:border-navy focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                      Publish Price As
                      <select
                        value={costing.priceUnit}
                        onChange={(e) =>
                          setCosting((p) => ({
                            ...p,
                            priceUnit:
                              e.target.value === 'per couple' ? 'per couple' : 'per person',
                          }))
                        }
                        className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-md focus:border-navy focus:outline-none"
                      >
                        <option value="per person">per person</option>
                        <option value="per couple">per couple</option>
                      </select>
                    </label>
                  </div>

                  <label className="inline-flex items-center gap-2 font-body text-body-sm text-navy cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={costing.applySeasonHikes}
                      onChange={(e) =>
                        setCosting((p) => ({ ...p, applySeasonHikes: e.target.checked }))
                      }
                      className="accent-navy h-4 w-4"
                    />
                    <span>
                      Apply active <strong>{activeSeason}</strong> hikes (Hotel {hotelHikePercent}%,
                      Cab {cabHikePercent}%, Meal {mealHikePercent}%)
                    </span>
                  </label>
                </section>

                {/* Breakdown Card */}
                <aside className="lg:col-span-5 rounded-2xl bg-navy text-white p-5 sm:p-6 flex flex-col gap-3 shadow-sm">
                  <h3 className="font-headline text-title-lg text-gold">Live Costing Summary</h3>
                  <div className="flex flex-col gap-2 font-body text-body-sm border-b border-white/15 pb-3">
                    <div className="flex justify-between">
                      <span className="text-white/80">
                        Hotel ({calc.rooms}R × {costing.nights}N)
                      </span>
                      <span className="tabular-nums">{formatInr(calc.totalHotel)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/80">
                        Meals ({costing.guests}G × {costing.nights}N)
                      </span>
                      <span className="tabular-nums">{formatInr(calc.totalMeals)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/80">Cab ({calc.days} days)</span>
                      <span className="tabular-nums">{formatInr(calc.totalCab)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/80">Fixed Extras</span>
                      <span className="tabular-nums">{formatInr(calc.extras)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-white/10 font-bold">
                      <span>Net Agency Cost</span>
                      <span className="tabular-nums">{formatInr(calc.netCost)}</span>
                    </div>
                    <div className="flex justify-between text-gold">
                      <span>Your Margin ({costing.marginPercent}%)</span>
                      <span className="tabular-nums">{formatInr(calc.marginAmount)}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 py-1">
                    <div className="flex justify-between items-baseline">
                      <span className="font-label text-label-sm text-white/85">Per Person</span>
                      <span className="font-headline text-headline-md text-white tabular-nums">
                        {formatInr(calc.perPerson)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="font-label text-label-sm text-white/85">Per Couple</span>
                      <span className="font-title text-title-lg text-gold tabular-nums">
                        {formatInr(calc.perCouple)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-2">
                    <button
                      type="button"
                      disabled={busyKey === `rate-${costing.slug}`}
                      onClick={() => void handleApplyCostingToLive()}
                      className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-5 py-2.5 font-label text-label-md hover:bg-gold/90 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>
                        Publish {formatInr(calc.recommendedUnitPrice)} {costing.priceUnit} Live
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={busyKey === 'save-costing'}
                      onClick={() => void handleSaveCostingSheet()}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-white/15 hover:bg-white/25 text-white px-5 py-2 font-label text-label-sm transition-colors cursor-pointer"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>Save Costing Sheet (Private)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyQuote()}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-white/40 hover:bg-white/10 text-white px-5 py-2 font-label text-label-sm transition-colors cursor-pointer"
                    >
                      {copiedQuote ? (
                        <Check className="h-4 w-4 text-gold" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{copiedQuote ? 'Copied Quote!' : 'Copy WhatsApp Quote'}</span>
                    </button>
                  </div>
                </aside>
              </div>
            )}

            {/* TAB 3: ENQUIRIES INBOX */}
            {tab === 'enquiries' && (
              <section className="rounded-2xl bg-white border border-outline-variant/70 p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-title text-title-lg text-navy">Saved Enquiries Inbox</h2>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Backup copy of website enquiries (guests still go straight to WhatsApp).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadEnquiries()}
                    disabled={busyKey === 'load-enquiries'}
                    className="inline-flex items-center gap-1.5 rounded-full bg-soft-slate text-navy px-4 py-2 font-label text-label-sm hover:bg-surface-container-high transition-colors cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${busyKey === 'load-enquiries' ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>Refresh</span>
                  </button>
                </div>

                {enquiries.length === 0 ? (
                  <p className="font-body text-body-md text-on-surface-variant py-8 text-center">
                    No enquiries saved yet. New submissions from the Home or Contact form will
                    appear here automatically.
                  </p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {enquiries.map((item) => {
                      const digits = item.phone.replace(/\D/g, '');
                      const waLink = digits
                        ? `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`
                        : '';
                      return (
                        <article
                          key={item.id}
                          className="rounded-xl bg-surface-container-low border border-outline-variant/60 p-4 flex flex-col gap-2"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h3 className="font-title text-title-md text-navy">{item.name}</h3>
                              <p className="font-body text-body-sm text-on-surface-variant">
                                {item.destination} • {item.guests} guest
                                {item.guests === '1' ? '' : 's'}
                                {item.travelDate ? ` • ${item.travelDate}` : ''}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-body text-body-sm text-on-surface-variant">
                                {item.createdAtLabel}
                              </span>
                              <select
                                aria-label="Enquiry status"
                                value={item.status}
                                onChange={(e) =>
                                  void handleUpdateEnquiryStatus(
                                    item.id,
                                    e.target.value as EnquiryStatus,
                                  )
                                }
                                className="rounded-full border border-outline-variant bg-white px-3 py-1 font-label text-label-sm text-navy"
                              >
                                <option value="new">new</option>
                                <option value="contacted">contacted</option>
                                <option value="booked">booked</option>
                                <option value="closed">closed</option>
                              </select>
                            </div>
                          </div>

                          <p className="font-body text-body-sm text-on-surface">
                            <strong>Stay:</strong> {item.hotelCategory || '—'} &nbsp;|&nbsp;{' '}
                            <strong>Vehicle:</strong> {item.vehicle || '—'}
                            {item.email ? ` | ${item.email}` : ''}
                          </p>
                          {item.message && (
                            <p className="font-body text-body-sm text-on-surface-variant">
                              {item.message}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {item.phone && (
                              <a
                                href={`tel:${item.phone}`}
                                className="inline-flex items-center gap-1.5 rounded-full bg-navy text-white px-4 py-1.5 font-label text-label-sm hover:bg-royal-blue transition-colors"
                              >
                                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{item.phone}</span>
                              </a>
                            )}
                            {waLink && (
                              <a
                                href={waLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-full bg-gold text-navy px-4 py-1.5 font-label text-label-sm hover:bg-gold/90 transition-colors"
                              >
                                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Reply on WhatsApp</span>
                              </a>
                            )}
                            {confirmDeleteId === item.id ? (
                              <button
                                type="button"
                                onClick={() => void handleDeleteEnquiry(item.id)}
                                className="ml-auto inline-flex items-center gap-1 rounded-full bg-error text-white px-3 py-1.5 font-label text-label-sm cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                aria-label="Delete enquiry"
                                className="ml-auto inline-flex items-center gap-1 rounded-full bg-white border border-outline-variant text-on-surface-variant hover:text-error px-3 py-1.5 font-label text-label-sm cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
