import {
  CalendarClock,
  Download,
  IndianRupee,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { formatInr } from '../context/PricingContext';
import { BRAND, PACKAGES } from '../data/voyajesData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export type CrmStatus =
  | 'new'
  | 'contacted'
  | 'quote_sent'
  | 'follow_up'
  | 'booked'
  | 'lost'
  | 'closed';

export type CrmSource =
  | 'hero-form'
  | 'contact-form'
  | 'phone'
  | 'whatsapp'
  | 'walk-in'
  | 'referral'
  | 'instagram';

export interface CrmLead {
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
  source: CrmSource;
  status: CrmStatus;
  followUpDate: string;
  quotedAmount: number;
  advancePaid: number;
  staffNotes: string;
  createdAtLabel: string;
}

const STAGE_META: Record<CrmStatus, { label: string; className: string }> = {
  new: { label: 'New', className: 'bg-gold/25 text-navy border border-gold/60' },
  contacted: { label: 'Contacted', className: 'bg-soft-slate text-navy border border-outline-variant' },
  quote_sent: { label: 'Quote Sent', className: 'bg-royal-blue/15 text-royal-blue border border-royal-blue/30' },
  follow_up: { label: 'Follow-up', className: 'bg-amber-100 text-amber-900 border border-amber-300' },
  booked: { label: 'Booked', className: 'bg-emerald-100 text-emerald-900 border border-emerald-300' },
  lost: { label: 'Lost', className: 'bg-rose-50 text-rose-800 border border-rose-200' },
  closed: { label: 'Closed', className: 'bg-surface-container-high text-on-surface-variant border border-outline-variant' },
};

const ALL_STAGES: CrmStatus[] = [
  'new',
  'contacted',
  'quote_sent',
  'follow_up',
  'booked',
  'lost',
  'closed',
];

const SOURCE_LABELS: Record<CrmSource, string> = {
  'hero-form': 'Website',
  'contact-form': 'Website',
  phone: 'Phone Call',
  whatsapp: 'WhatsApp',
  'walk-in': 'Walk-in',
  referral: 'Referral',
  instagram: 'Instagram',
};

const MANUAL_SOURCES: CrmSource[] = ['phone', 'whatsapp', 'walk-in', 'referral', 'instagram'];

const HOTEL_OPTIONS = [
  '3-Star (comfortable)',
  '4-Star (deluxe)',
  '5-Star (luxury)',
  'Dal Lake Houseboat',
  'Mix (Hotel + Houseboat)',
];

const VEHICLE_OPTIONS = [
  'Sedan (Dzire/Etios)',
  'SUV (Creta)',
  'MUV (Ertiga)',
  'Innova Crysta',
  'Tempo Traveller',
];

const DESTINATION_OPTIONS = [
  ...PACKAGES.map((p) => p.title),
  'Custom Kashmir Trip',
  'Kashmir + Ladakh Trip',
];

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function clampMoney(val: unknown): number {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(10000000, Math.round(num));
}

function sanitizePhoneForWa(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  return digits.length === 10 ? `91${digits}` : digits;
}

function buildWaMessage(lead: CrmLead, kind: 'greeting' | 'quote' | 'followup' | 'confirmed'): string {
  const dest = lead.destination || 'Kashmir';
  const guests = lead.guests ? `${lead.guests} guest${lead.guests === '1' ? '' : 's'}` : '';
  const datePart = lead.travelDate ? ` for ${lead.travelDate}` : '';
  const balance = Math.max(0, lead.quotedAmount - lead.advancePaid);

  if (kind === 'quote') {
    const quoteLine =
      lead.quotedAmount > 0 ? `\nEstimated Total: ${formatInr(lead.quotedAmount)}` : '';
    return `Salam ${lead.name}, thank you for contacting ${BRAND.name}.\n\nHere is your quote update for ${dest}${guests ? ` (${guests})` : ''}${datePart}.${quoteLine}\nStay: ${lead.hotelCategory || 'As discussed'}\nVehicle: ${lead.vehicle || 'As discussed'}\nMeals: as per confirmed plan\n\nReply here to confirm or customise.\n— ${BRAND.name} (${BRAND.phonePrimary})`;
  }
  if (kind === 'followup') {
    return `Salam ${lead.name}, checking in from ${BRAND.name} regarding your ${dest} trip${datePart}. Would you like any changes to the hotel, vehicle, or quote?\n\n— ${BRAND.name} (${BRAND.phonePrimary})`;
  }
  if (kind === 'confirmed') {
    const payLine =
      lead.quotedAmount > 0
        ? `\nTotal: ${formatInr(lead.quotedAmount)} | Advance: ${formatInr(lead.advancePaid)} | Balance: ${formatInr(balance)}`
        : '';
    return `Salam ${lead.name}, your booking with ${BRAND.name} for ${dest}${datePart} is confirmed!${payLine}\n\nThank you for choosing ${BRAND.name} (${BRAND.phonePrimary}).`;
  }
  return `Salam ${lead.name}, thank you for reaching out to ${BRAND.name} for your ${dest} trip${datePart}. How may we help you plan your stay?\n\n— ${BRAND.name} (${BRAND.phonePrimary})`;
}

function csvSafeCell(value: string | number): string {
  const str = String(value ?? '');
  const trimmed = str.replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

interface CrmPanelProps {
  leads: CrmLead[];
  setLeads: React.Dispatch<React.SetStateAction<CrmLead[]>>;
  loading: boolean;
  onRefresh: () => Promise<void>;
  adminUid: string;
  showNotice: (type: 'ok' | 'err', text: string) => void;
}

interface NewLeadDraft {
  name: string;
  phone: string;
  email: string;
  destination: string;
  hotelCategory: string;
  vehicle: string;
  travelDate: string;
  guests: string;
  source: CrmSource;
  status: CrmStatus;
  followUpDate: string;
  quotedAmount: string;
  advancePaid: string;
  message: string;
  staffNotes: string;
}

const EMPTY_NEW_LEAD: NewLeadDraft = {
  name: '',
  phone: '',
  email: '',
  destination: DESTINATION_OPTIONS[0],
  hotelCategory: HOTEL_OPTIONS[0],
  vehicle: VEHICLE_OPTIONS[0],
  travelDate: '',
  guests: '2',
  source: 'phone',
  status: 'new',
  followUpDate: '',
  quotedAmount: '',
  advancePaid: '',
  message: '',
  staffNotes: '',
};

export default function CrmPanel({
  leads,
  setLeads,
  loading,
  onRefresh,
  adminUid,
  showNotice,
}: CrmPanelProps) {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | CrmStatus>('all');
  const [dueOnly, setDueOnly] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newLead, setNewLead] = useState<NewLeadDraft>(EMPTY_NEW_LEAD);
  const [savingNew, setSavingNew] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<CrmLead | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [waKindById, setWaKindById] = useState<Record<string, 'greeting' | 'quote' | 'followup' | 'confirmed'>>({});

  const today = todayIso();

  const stats = useMemo(() => {
    let activeCount = 0;
    let dueCount = 0;
    let bookedCount = 0;
    let bookedQuoted = 0;
    let bookedAdvance = 0;

    for (const lead of leads) {
      const isActive =
        lead.status === 'new' ||
        lead.status === 'contacted' ||
        lead.status === 'quote_sent' ||
        lead.status === 'follow_up';
      if (isActive) {
        activeCount += 1;
        if (lead.followUpDate && lead.followUpDate <= today) {
          dueCount += 1;
        }
      }
      if (lead.status === 'booked') {
        bookedCount += 1;
        bookedQuoted += lead.quotedAmount;
        bookedAdvance += lead.advancePaid;
      }
    }

    return {
      total: leads.length,
      activeCount,
      dueCount,
      bookedCount,
      bookedQuoted,
      bookedAdvance,
      bookedBalance: Math.max(0, bookedQuoted - bookedAdvance),
    };
  }, [leads, today]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      if (stageFilter !== 'all' && lead.status !== stageFilter) return false;
      if (dueOnly) {
        const isOpen = lead.status !== 'booked' && lead.status !== 'lost' && lead.status !== 'closed';
        if (!isOpen || !lead.followUpDate || lead.followUpDate > today) return false;
      }
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        lead.destination.toLowerCase().includes(q) ||
        lead.staffNotes.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q)
      );
    });
  }, [leads, search, stageFilter, dueOnly, today]);

  const startEdit = (lead: CrmLead) => {
    if (editingId === lead.id) {
      setEditingId(null);
      setEditDraft(null);
      return;
    }
    setEditingId(lead.id);
    setEditDraft({ ...lead });
  };

  const handleQuickStageChange = async (leadId: string, nextStatus: CrmStatus) => {
    const path = `enquiries/${leadId}`;
    setSavingId(leadId);
    try {
      await updateDoc(doc(db, 'enquiries', leadId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
        updatedBy: adminUid,
      });
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: nextStatus } : l)));
      if (editDraft && editDraft.id === leadId) {
        setEditDraft({ ...editDraft, status: nextStatus });
      }
      showNotice('ok', `Stage updated to ${STAGE_META[nextStatus].label}.`);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        showNotice('err', msg.includes('permission') ? 'Permission denied while updating stage.' : 'Could not update stage. Please try again.');
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveEdit = async () => {
    if (!editDraft) return;
    if (editDraft.name.trim().length < 1 || editDraft.phone.trim().length < 5) {
      showNotice('err', 'Please enter a valid guest name and phone number.');
      return;
    }
    const leadId = editDraft.id;
    const path = `enquiries/${leadId}`;
    setSavingId(leadId);

    const payload = {
      name: editDraft.name.trim().slice(0, 100),
      phone: editDraft.phone.trim().slice(0, 30),
      email: editDraft.email.trim().slice(0, 120),
      destination: editDraft.destination.trim().slice(0, 120) || 'Custom Kashmir Trip',
      hotelCategory: editDraft.hotelCategory.trim().slice(0, 80),
      vehicle: editDraft.vehicle.trim().slice(0, 80),
      travelDate: editDraft.travelDate.trim().slice(0, 30),
      guests: (editDraft.guests.trim() || '2').slice(0, 20),
      message: editDraft.message.trim().slice(0, 600),
      status: editDraft.status,
      followUpDate: editDraft.followUpDate.trim().slice(0, 20),
      quotedAmount: clampMoney(editDraft.quotedAmount),
      advancePaid: clampMoney(editDraft.advancePaid),
      staffNotes: editDraft.staffNotes.trim().slice(0, 1500),
      updatedAt: serverTimestamp(),
      updatedBy: adminUid,
    };

    try {
      await updateDoc(doc(db, 'enquiries', leadId), payload);
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                name: payload.name,
                phone: payload.phone,
                email: payload.email,
                destination: payload.destination,
                hotelCategory: payload.hotelCategory,
                vehicle: payload.vehicle,
                travelDate: payload.travelDate,
                guests: payload.guests,
                message: payload.message,
                status: payload.status,
                followUpDate: payload.followUpDate,
                quotedAmount: payload.quotedAmount,
                advancePaid: payload.advancePaid,
                staffNotes: payload.staffNotes,
              }
            : l,
        ),
      );
      setEditingId(null);
      setEditDraft(null);
      showNotice('ok', `Saved changes for ${payload.name}.`);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        showNotice('err', msg.includes('permission') ? 'Permission denied while saving lead.' : 'Could not save lead changes.');
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newLead.name.trim().length < 1) {
      showNotice('err', 'Please enter guest name.');
      return;
    }
    if (newLead.phone.trim().length < 5) {
      showNotice('err', 'Please enter a valid phone number (at least 5 digits).');
      return;
    }
    const cleanId = `crm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const path = `enquiries/${cleanId}`;
    setSavingNew(true);

    const record = {
      name: newLead.name.trim().slice(0, 100),
      phone: newLead.phone.trim().slice(0, 30),
      email: newLead.email.trim().slice(0, 120),
      destination: newLead.destination.trim().slice(0, 120) || 'Custom Kashmir Trip',
      hotelCategory: newLead.hotelCategory.trim().slice(0, 80),
      vehicle: newLead.vehicle.trim().slice(0, 80),
      travelDate: newLead.travelDate.trim().slice(0, 30),
      guests: (newLead.guests.trim() || '2').slice(0, 20),
      message: newLead.message.trim().slice(0, 600),
      source: newLead.source,
      status: newLead.status,
      followUpDate: newLead.followUpDate.trim().slice(0, 20),
      quotedAmount: clampMoney(newLead.quotedAmount),
      advancePaid: clampMoney(newLead.advancePaid),
      staffNotes: newLead.staffNotes.trim().slice(0, 1500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: adminUid,
    };

    try {
      await setDoc(doc(db, 'enquiries', cleanId), record);
      setLeads((prev) => [
        {
          id: cleanId,
          name: record.name,
          phone: record.phone,
          email: record.email,
          destination: record.destination,
          hotelCategory: record.hotelCategory,
          vehicle: record.vehicle,
          travelDate: record.travelDate,
          guests: record.guests,
          message: record.message,
          source: record.source,
          status: record.status,
          followUpDate: record.followUpDate,
          quotedAmount: record.quotedAmount,
          advancePaid: record.advancePaid,
          staffNotes: record.staffNotes,
          createdAtLabel: 'Just now',
        },
        ...prev,
      ]);
      setNewLead(EMPTY_NEW_LEAD);
      setShowAddForm(false);
      showNotice('ok', `Added ${record.name} to ${BRAND.name}.`);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        showNotice('err', msg.includes('permission') ? 'Permission denied while adding lead.' : 'Could not add lead. Please try again.');
      }
    } finally {
      setSavingNew(false);
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    const path = `enquiries/${leadId}`;
    setSavingId(leadId);
    try {
      await deleteDoc(doc(db, 'enquiries', leadId));
      setLeads((prev) => prev.filter((l) => l.id !== leadId));
      setConfirmDeleteId(null);
      if (editingId === leadId) {
        setEditingId(null);
        setEditDraft(null);
      }
      showNotice('ok', 'Lead deleted.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch {
        showNotice('err', 'Could not delete lead.');
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleExportCsv = () => {
    if (filteredLeads.length === 0) {
      showNotice('err', 'No leads to export.');
      return;
    }
    const headers = [
      'Name',
      'Phone',
      'Email',
      'Destination',
      'Hotel Category',
      'Vehicle',
      'Travel Date',
      'Guests',
      'Source',
      'Stage',
      'Follow-up Date',
      'Quoted (INR)',
      'Advance Paid (INR)',
      'Balance Due (INR)',
      'Guest Message',
      'Staff Notes',
      'Created',
    ];
    const rows = filteredLeads.map((l) => [
      l.name,
      l.phone,
      l.email,
      l.destination,
      l.hotelCategory,
      l.vehicle,
      l.travelDate,
      l.guests,
      SOURCE_LABELS[l.source] ?? l.source,
      STAGE_META[l.status]?.label ?? l.status,
      l.followUpDate,
      l.quotedAmount,
      l.advancePaid,
      Math.max(0, l.quotedAmount - l.advancePaid),
      l.message,
      l.staffNotes,
      l.createdAtLabel,
    ]);
    const csv = [headers, ...rows].map((row) => row.map(csvSafeCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `burzul-voyajes-leads-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice('ok', `Exported ${filteredLeads.length} leads to CSV.`);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* KPI Summary Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white border border-outline-variant/70 p-4 flex flex-col gap-1">
          <span className="font-label text-label-sm text-on-surface-variant">Total Leads</span>
          <span className="font-headline text-headline-md text-navy tabular-nums">
            {stats.total}
          </span>
        </div>
        <div className="rounded-2xl bg-white border border-outline-variant/70 p-4 flex flex-col gap-1">
          <span className="font-label text-label-sm text-on-surface-variant">Active Pipeline</span>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-headline-md text-navy tabular-nums">
              {stats.activeCount}
            </span>
            {stats.dueCount > 0 && (
              <span className="font-label text-label-sm text-amber-800">
                {stats.dueCount} due
              </span>
            )}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-outline-variant/70 p-4 flex flex-col gap-1">
          <span className="font-label text-label-sm text-on-surface-variant">Booked Trips</span>
          <span className="font-headline text-headline-md text-emerald-800 tabular-nums">
            {stats.bookedCount}
          </span>
        </div>
        <div className="rounded-2xl bg-navy text-white p-4 flex flex-col gap-1">
          <span className="font-label text-label-sm text-white/80">Booked Balance Due</span>
          <span className="font-headline text-headline-sm text-gold tabular-nums">
            {formatInr(stats.bookedBalance)}
          </span>
          <span className="font-body text-xs text-white/75 tabular-nums">
            Adv: {formatInr(stats.bookedAdvance)} / {formatInr(stats.bookedQuoted)}
          </span>
        </div>
      </section>

      {/* Main CRM Panel */}
      <section className="rounded-2xl bg-white border border-outline-variant/70 p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-title text-title-lg text-navy">{BRAND.name} — Leads & Bookings</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              All website enquiries save here automatically. Track follow-ups, quotes, advances, and notes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gold text-navy px-4 py-2 font-label text-label-sm hover:bg-gold/90 transition-colors cursor-pointer shadow-xs"
            >
              {showAddForm ? <X className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
              <span>{showAddForm ? 'Close' : 'Add Lead'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-full bg-soft-slate text-navy px-4 py-2 font-label text-label-sm hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => void onRefresh()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-white text-navy px-4 py-2 font-label text-label-sm hover:bg-soft-slate transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Add Manual Lead Form */}
        {showAddForm && (
          <form
            onSubmit={(e) => void handleAddLead(e)}
            className="rounded-xl bg-soft-slate/60 border border-outline-variant p-4 sm:p-5 flex flex-col gap-4"
          >
            <h3 className="font-title text-title-md text-navy">Add Phone / WhatsApp / Walk-in Lead</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Guest Name *
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={newLead.name}
                  onChange={(e) => setNewLead((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Full name"
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Phone / WhatsApp *
                <input
                  type="tel"
                  required
                  maxLength={30}
                  value={newLead.phone}
                  onChange={(e) => setNewLead((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+91-XXXXXXXXXX"
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Email (optional)
                <input
                  type="email"
                  maxLength={120}
                  value={newLead.email}
                  onChange={(e) => setNewLead((p) => ({ ...p, email: e.target.value }))}
                  placeholder="guest@email.com"
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Destination / Package
                <select
                  value={newLead.destination}
                  onChange={(e) => setNewLead((p) => ({ ...p, destination: e.target.value }))}
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                >
                  {DESTINATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Hotel Category
                <select
                  value={newLead.hotelCategory}
                  onChange={(e) => setNewLead((p) => ({ ...p, hotelCategory: e.target.value }))}
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                >
                  {HOTEL_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Vehicle
                <select
                  value={newLead.vehicle}
                  onChange={(e) => setNewLead((p) => ({ ...p, vehicle: e.target.value }))}
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                >
                  {VEHICLE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Travel Date
                <input
                  type="date"
                  value={newLead.travelDate}
                  onChange={(e) => setNewLead((p) => ({ ...p, travelDate: e.target.value }))}
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Guests
                <input
                  type="text"
                  maxLength={20}
                  value={newLead.guests}
                  onChange={(e) => setNewLead((p) => ({ ...p, guests: e.target.value }))}
                  placeholder="2"
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Lead Source
                <select
                  value={newLead.source}
                  onChange={(e) => setNewLead((p) => ({ ...p, source: e.target.value as CrmSource }))}
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                >
                  {MANUAL_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {SOURCE_LABELS[src]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Stage
                <select
                  value={newLead.status}
                  onChange={(e) => setNewLead((p) => ({ ...p, status: e.target.value as CrmStatus }))}
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                >
                  {ALL_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {STAGE_META[st].label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Follow-up Date
                <input
                  type="date"
                  value={newLead.followUpDate}
                  onChange={(e) => setNewLead((p) => ({ ...p, followUpDate: e.target.value }))}
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Total Quote (₹)
                <input
                  type="number"
                  min={0}
                  max={10000000}
                  value={newLead.quotedAmount}
                  onChange={(e) => setNewLead((p) => ({ ...p, quotedAmount: e.target.value }))}
                  placeholder="0"
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm tabular-nums focus:border-navy focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                Advance Paid (₹)
                <input
                  type="number"
                  min={0}
                  max={10000000}
                  value={newLead.advancePaid}
                  onChange={(e) => setNewLead((p) => ({ ...p, advancePaid: e.target.value }))}
                  placeholder="0"
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm tabular-nums focus:border-navy focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 font-label text-label-sm text-navy sm:col-span-2">
                Private Notes
                <input
                  type="text"
                  maxLength={1500}
                  value={newLead.staffNotes}
                  onChange={(e) => setNewLead((p) => ({ ...p, staffNotes: e.target.value }))}
                  placeholder="e.g. Wants Gulmarg Gondola + heater room; call after 6 PM"
                  className="rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-full border border-outline-variant bg-white text-navy px-4 py-2 font-label text-label-sm hover:bg-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingNew}
                className="inline-flex items-center gap-1.5 rounded-full bg-navy text-white px-5 py-2 font-label text-label-sm hover:bg-royal-blue disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{savingNew ? 'Saving...' : 'Save Lead'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <label className="relative flex-1">
            <Search
              className="h-4 w-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, destination, or notes..."
              className="w-full rounded-full border border-outline-variant bg-surface-container-low pl-9 pr-4 py-2 font-body text-body-sm text-on-surface focus:border-navy focus:bg-white focus:outline-none"
            />
          </label>
          <select
            aria-label="Filter by stage"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as 'all' | CrmStatus)}
            className="rounded-full border border-outline-variant bg-white px-4 py-2 font-label text-label-sm text-navy focus:border-navy focus:outline-none"
          >
            <option value="all">All Stages ({leads.length})</option>
            {ALL_STAGES.map((st) => (
              <option key={st} value={st}>
                {STAGE_META[st].label}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-white px-4 py-2 font-label text-label-sm text-navy cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={dueOnly}
              onChange={(e) => setDueOnly(e.target.checked)}
              className="accent-navy h-4 w-4"
            />
            <span>Due ({stats.dueCount})</span>
          </label>
        </div>

        {/* Leads List */}
        {filteredLeads.length === 0 ? (
          <p className="font-body text-body-md text-on-surface-variant py-8 text-center">
            {leads.length === 0
              ? 'No leads saved yet. Website enquiries appear here automatically, or click Add Lead above.'
              : 'No leads match your current search or filter.'}
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredLeads.map((lead) => {
              const isEditing = editingId === lead.id && editDraft?.id === lead.id;
              const isOpen = lead.status !== 'booked' && lead.status !== 'lost' && lead.status !== 'closed';
              const isDue = isOpen && Boolean(lead.followUpDate) && lead.followUpDate <= today;
              const balance = Math.max(0, lead.quotedAmount - lead.advancePaid);
              const waDigits = sanitizePhoneForWa(lead.phone);
              const waKind = waKindById[lead.id] ?? (lead.status === 'booked' ? 'confirmed' : lead.quotedAmount > 0 ? 'quote' : 'greeting');
              const waUrl = waDigits
                ? `https://wa.me/${waDigits}?text=${encodeURIComponent(buildWaMessage(lead, waKind))}`
                : '';

              return (
                <article
                  key={lead.id}
                  className={`rounded-xl border p-4 flex flex-col gap-3 transition-colors ${
                    isDue
                      ? 'bg-amber-50/50 border-amber-300'
                      : 'bg-surface-container-low border-outline-variant/70'
                  }`}
                >
                  {/* Top Row */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-title text-title-md text-navy">{lead.name}</h3>
                        <span className="text-xs font-label text-on-surface-variant bg-white border border-outline-variant/70 rounded px-2 py-0.5">
                          {SOURCE_LABELS[lead.source] ?? lead.source}
                        </span>
                        {isDue && (
                          <span className="inline-flex items-center gap-1 text-xs font-label text-amber-900 bg-amber-200/70 rounded px-2 py-0.5">
                            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {lead.followUpDate === today ? 'Follow up today' : `Overdue: ${lead.followUpDate}`}
                            </span>
                          </span>
                        )}
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {lead.destination} • {lead.guests} guest{lead.guests === '1' ? '' : 's'}
                        {lead.travelDate ? ` • Travel: ${lead.travelDate}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-body text-xs text-on-surface-variant">
                        {lead.createdAtLabel}
                      </span>
                      <select
                        aria-label="Lead stage"
                        value={lead.status}
                        disabled={savingId === lead.id}
                        onChange={(e) =>
                          void handleQuickStageChange(lead.id, e.target.value as CrmStatus)
                        }
                        className={`rounded-full px-3 py-1 font-label text-label-sm cursor-pointer focus:outline-none ${STAGE_META[lead.status].className}`}
                      >
                        {ALL_STAGES.map((st) => (
                          <option key={st} value={st}>
                            {STAGE_META[st].label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Summary Details */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 font-body text-body-sm text-on-surface">
                    <span>
                      <strong>Stay:</strong> {lead.hotelCategory || '—'}
                    </span>
                    <span>
                      <strong>Vehicle:</strong> {lead.vehicle || '—'}
                    </span>
                    {lead.email && (
                      <span>
                        <strong>Email:</strong> {lead.email}
                      </span>
                    )}
                    {lead.followUpDate && !isDue && (
                      <span className="inline-flex items-center gap-1 text-navy">
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Follow-up: {lead.followUpDate}</span>
                      </span>
                    )}
                  </div>

                  {/* Payment Summary Strip */}
                  {(lead.quotedAmount > 0 || lead.advancePaid > 0) && (
                    <div className="inline-flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-white border border-outline-variant/60 px-3 py-2 font-body text-body-sm tabular-nums w-fit">
                      <span className="inline-flex items-center gap-1 text-navy">
                        <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                        <strong>Quote:</strong> {formatInr(lead.quotedAmount)}
                      </span>
                      <span className="text-emerald-800">
                        <strong>Advance:</strong> {formatInr(lead.advancePaid)}
                      </span>
                      <span className={balance > 0 ? 'text-amber-800' : 'text-emerald-800'}>
                        <strong>Balance:</strong> {formatInr(balance)}
                      </span>
                    </div>
                  )}

                  {lead.message && (
                    <p className="font-body text-body-sm text-on-surface-variant">
                      <strong>Guest note:</strong> {lead.message}
                    </p>
                  )}
                  {lead.staffNotes && (
                    <p className="font-body text-body-sm text-navy bg-white/80 border border-outline-variant/50 rounded-lg px-3 py-2">
                      <strong>Internal note:</strong> {lead.staffNotes}
                    </p>
                  )}

                  {/* Quick Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {lead.phone && (
                      <a
                        href={`tel:${lead.phone}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-navy text-white px-4 py-1.5 font-label text-label-sm hover:bg-royal-blue transition-colors"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lead.phone}</span>
                      </a>
                    )}
                    {waUrl && (
                      <div className="inline-flex items-center gap-1 rounded-full bg-gold/90 p-0.5 pl-2.5">
                        <select
                          aria-label="WhatsApp message template"
                          value={waKind}
                          onChange={(e) =>
                            setWaKindById((prev) => ({
                              ...prev,
                              [lead.id]: e.target.value as 'greeting' | 'quote' | 'followup' | 'confirmed',
                            }))
                          }
                          className="bg-transparent font-label text-xs text-navy focus:outline-none cursor-pointer"
                        >
                          <option value="greeting">Greeting</option>
                          <option value="quote">Send Quote</option>
                          <option value="followup">Follow-up</option>
                          <option value="confirmed">Confirmed</option>
                        </select>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-navy text-white px-3 py-1 font-label text-label-sm hover:bg-royal-blue transition-colors"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => startEdit(lead)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white border border-outline-variant text-navy px-3.5 py-1.5 font-label text-label-sm hover:bg-soft-slate transition-colors cursor-pointer"
                    >
                      {isEditing ? (
                        <>
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Close Edit</span>
                        </>
                      ) : (
                        <>
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit Details</span>
                        </>
                      )}
                    </button>

                    {confirmDeleteId === lead.id ? (
                      <div className="ml-auto flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-full bg-white border border-outline-variant text-navy px-3 py-1.5 font-label text-label-sm cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={savingId === lead.id}
                          onClick={() => void handleDeleteLead(lead.id)}
                          className="rounded-full bg-error text-white px-3 py-1.5 font-label text-label-sm cursor-pointer disabled:opacity-60"
                        >
                          Confirm Delete
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(lead.id)}
                        aria-label="Delete lead"
                        className="ml-auto inline-flex items-center gap-1 rounded-full bg-white border border-outline-variant text-on-surface-variant hover:text-error px-3 py-1.5 font-label text-label-sm cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Inline Lead Editor */}
                  {isEditing && editDraft && (
                    <div className="rounded-xl bg-white border border-navy/20 p-4 flex flex-col gap-3 mt-1">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                          Follow-up Date
                          <input
                            type="date"
                            value={editDraft.followUpDate}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, followUpDate: e.target.value })
                            }
                            className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                          Total Quote (₹)
                          <input
                            type="number"
                            min={0}
                            max={10000000}
                            value={editDraft.quotedAmount}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, quotedAmount: Number(e.target.value) })
                            }
                            className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-sm tabular-nums focus:border-navy focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                          Advance Paid (₹)
                          <input
                            type="number"
                            min={0}
                            max={10000000}
                            value={editDraft.advancePaid}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, advancePaid: Number(e.target.value) })
                            }
                            className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-sm tabular-nums focus:border-navy focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                          Destination
                          <input
                            type="text"
                            maxLength={120}
                            value={editDraft.destination}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, destination: e.target.value })
                            }
                            className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                          Hotel Category
                          <input
                            type="text"
                            maxLength={80}
                            value={editDraft.hotelCategory}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, hotelCategory: e.target.value })
                            }
                            className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                          Vehicle
                          <input
                            type="text"
                            maxLength={80}
                            value={editDraft.vehicle}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, vehicle: e.target.value })
                            }
                            className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                          Travel Date
                          <input
                            type="text"
                            maxLength={30}
                            value={editDraft.travelDate}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, travelDate: e.target.value })
                            }
                            placeholder="YYYY-MM-DD"
                            className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                          Guests
                          <input
                            type="text"
                            maxLength={20}
                            value={editDraft.guests}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, guests: e.target.value })
                            }
                            className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                          Email
                          <input
                            type="email"
                            maxLength={120}
                            value={editDraft.email}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, email: e.target.value })
                            }
                            className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                          />
                        </label>
                      </div>

                      <label className="flex flex-col gap-1 font-label text-label-sm text-navy">
                        Private Internal Notes
                        <textarea
                          rows={2}
                          maxLength={1500}
                          value={editDraft.staffNotes}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, staffNotes: e.target.value })
                          }
                          placeholder="Call summary, room preferences, flight time, special requests..."
                          className="rounded-lg border border-outline-variant px-3 py-2 font-body text-body-sm focus:border-navy focus:outline-none"
                        />
                      </label>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setEditDraft(null);
                          }}
                          className="rounded-full border border-outline-variant bg-white text-navy px-4 py-2 font-label text-label-sm hover:bg-soft-slate cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={savingId === lead.id}
                          onClick={() => void handleSaveEdit()}
                          className="inline-flex items-center gap-1.5 rounded-full bg-gold text-navy px-5 py-2 font-label text-label-sm hover:bg-gold/90 disabled:opacity-60 cursor-pointer"
                        >
                          <Save className="h-4 w-4" aria-hidden="true" />
                          <span>{savingId === lead.id ? 'Saving...' : 'Save Lead'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
