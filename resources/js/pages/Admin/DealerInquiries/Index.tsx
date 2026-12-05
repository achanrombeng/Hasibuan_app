import Pagination from '@/components/pagination';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import AdminLayout from '@/layouts/admin/admin-layout';
import { Head, router } from '@inertiajs/react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface DealerInquiryItem {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: 'new' | 'contacted' | 'resolved' | 'archived';
  notes: string | null;
  ip_address: string | null;
  created_at: string;
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface Props {
  inquiries: {
    data: DealerInquiryItem[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    per_page: number;
    total: number;
    links: PaginationLink[];
  };
  filters: {
    search?: string;
    status?: string;
  };
  stats: {
    total: number;
    new: number;
    contacted: number;
    resolved: number;
  };
}

const STATUS_CONFIG: Record<
  string,
  { label: string; bg: string; text: string; border: string }
> = {
  new: {
    label: 'New Inquiry',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
  },
  contacted: {
    label: 'Contacted',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
  resolved: {
    label: 'Resolved',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
  },
  archived: {
    label: 'Archived',
    bg: 'bg-neutral-50',
    text: 'text-neutral-600',
    border: 'border-neutral-200',
  },
};

function formatInquiryDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface InquiryActionButtonsProps {
  inquiry: DealerInquiryItem;
  onView: (inquiry: DealerInquiryItem) => void;
  onDelete: (inquiry: DealerInquiryItem) => void;
}

function InquiryActionButtons({
  inquiry,
  onView,
  onDelete,
}: InquiryActionButtonsProps) {
  return (
    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={() => onView(inquiry)}
        className="cursor-pointer rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-100"
      >
        View Details
      </button>
      <button
        type="button"
        onClick={() => onDelete(inquiry)}
        className="cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
        title="Delete"
        aria-label={`Delete inquiry from ${inquiry.name}`}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export default function DealerInquiriesIndex({
  inquiries,
  filters,
  stats,
}: Props) {
  const serverSearch = filters.search || '';
  const selectedStatus = filters.status || '';

  const [searchTerm, setSearchTerm] = useState(serverSearch);
  const [prevServerSearch, setPrevServerSearch] = useState(serverSearch);
  if (serverSearch !== prevServerSearch) {
    setPrevServerSearch(serverSearch);
    setSearchTerm(serverSearch);
  }

  const [selectedInquiry, setSelectedInquiry] =
    useState<DealerInquiryItem | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [inquiryToDelete, setInquiryToDelete] =
    useState<DealerInquiryItem | null>(null);
  const [notes, setNotes] = useState('');
  const [updateStatus, setUpdateStatus] = useState<string>('new');
  const [showSaveConfirmDialog, setShowSaveConfirmDialog] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { t } = useTranslation();

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  const buildQueryParams = (nextSearch: string, nextStatus: string) => {
    const params: Record<string, string> = {};
    if (nextSearch.trim()) params.search = nextSearch.trim();
    if (nextStatus) params.status = nextStatus;

    const currentParams =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null;
    const perPage = currentParams?.get('per_page');
    if (perPage) params.per_page = perPage;

    return params;
  };

  const handleSearchChange = (nextSearch: string) => {
    setSearchTerm(nextSearch);
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    searchTimerRef.current = setTimeout(() => {
      router.get(
        '/admin/dealer-inquiries',
        buildQueryParams(nextSearch, selectedStatus),
        { preserveState: true, preserveScroll: true, replace: true },
      );
    }, 350);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    router.get(
      '/admin/dealer-inquiries',
      buildQueryParams(searchTerm, selectedStatus),
      { preserveState: true, preserveScroll: true, replace: true },
    );
  };

  const handleStatusFilter = (status: string) => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    router.get(
      '/admin/dealer-inquiries',
      buildQueryParams(searchTerm, status),
      { preserveState: true, preserveScroll: true, replace: true },
    );
  };

  const openDetailModal = (inquiry: DealerInquiryItem) => {
    setSelectedInquiry(inquiry);
    setUpdateStatus(inquiry.status);
    setNotes(inquiry.notes || '');
  };

  const handleSaveClick = () => {
    setShowSaveConfirmDialog(true);
  };

  const confirmSaveStatus = () => {
    if (!selectedInquiry) return;
    setIsSaving(true);
    router.put(
      `/admin/dealer-inquiries/${selectedInquiry.id}`,
      { status: updateStatus, notes },
      {
        preserveScroll: true,
        onSuccess: () => {
          setShowSaveConfirmDialog(false);
          setSelectedInquiry(null);
        },
        onError: () => {
          setShowSaveConfirmDialog(false);
        },
        onFinish: () => {
          setIsSaving(false);
        },
      },
    );
  };

  const confirmDelete = (inquiry: DealerInquiryItem) => {
    setInquiryToDelete(inquiry);
    setDeleteModalOpen(true);
  };

  const handleDelete = () => {
    if (!inquiryToDelete) return;
    router.delete(`/admin/dealer-inquiries/${inquiryToDelete.id}`, {
      preserveScroll: true,
      onSuccess: () => {
        setDeleteModalOpen(false);
        setInquiryToDelete(null);
        if (selectedInquiry?.id === inquiryToDelete.id) {
          setSelectedInquiry(null);
        }
      },
    });
  };

  const kpiCards = [
    {
      label: 'Total Inquiries',
      value: stats.total,
      icon: Building2,
      cardClass: 'border-neutral-200 bg-white',
      labelClass: 'text-neutral-500',
      iconClass: 'text-neutral-400',
      valueClass: 'text-neutral-900',
    },
    {
      label: 'New Inquiries',
      value: stats.new,
      icon: Clock,
      cardClass: 'border-amber-200 bg-amber-50/50',
      labelClass: 'text-amber-700',
      iconClass: 'text-amber-600',
      valueClass: 'text-amber-800',
    },
    {
      label: 'Contacted',
      value: stats.contacted,
      icon: MessageSquare,
      cardClass: 'border-blue-200 bg-blue-50/50',
      labelClass: 'text-blue-700',
      iconClass: 'text-blue-600',
      valueClass: 'text-blue-800',
    },
    {
      label: 'Resolved',
      value: stats.resolved,
      icon: CheckCircle2,
      cardClass: 'border-emerald-200 bg-emerald-50/50',
      labelClass: 'text-emerald-700',
      iconClass: 'text-emerald-600',
      valueClass: 'text-emerald-800',
    },
  ];

  return (
    <AdminLayout>
      <Head title="Dealer Inquiries" />

      <div className="w-full space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">
              Dealer & Partnership Inquiries
            </h1>
            <p className="mt-0.5 text-xs text-neutral-500 sm:mt-1 sm:text-sm">
              Review and manage business partnership inquiries submitted from
              the website.
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className={`rounded-xl border p-3.5 shadow-xs sm:p-4 lg:p-5 ${card.cardClass}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`text-[11px] leading-tight font-semibold tracking-wider uppercase sm:text-xs ${card.labelClass}`}
                  >
                    {card.label}
                  </span>
                  <Icon
                    className={`h-4 w-4 shrink-0 sm:h-5 sm:w-5 ${card.iconClass}`}
                  />
                </div>
                <p
                  className={`mt-2 text-xl font-bold sm:text-2xl ${card.valueClass}`}
                >
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-3.5 shadow-xs sm:p-4 md:flex-row md:items-center md:justify-between">
          {/* Search Form */}
          <form
            onSubmit={handleSearch}
            className="relative flex-1 md:max-w-xs lg:max-w-sm xl:max-w-md"
          >
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by name, email, or message..."
              className="w-full rounded-lg border border-neutral-200 py-2 pr-4 pl-9 text-base text-neutral-800 placeholder:text-sm placeholder:text-neutral-400 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 focus:outline-none sm:text-sm"
            />
          </form>

          {/* Status Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {['', 'new', 'contacted', 'resolved'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => handleStatusFilter(status)}
                className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedStatus === status
                    ? 'bg-teal-600 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {status === '' ? 'All' : STATUS_CONFIG[status]?.label || status}
              </button>
            ))}
          </div>
        </div>

        {/* Inquiries List & Table */}
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
          {/* Mobile Card List */}
          <div className="divide-y divide-neutral-200 md:hidden">
            {inquiries.data.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm text-neutral-500">
                No dealer inquiries found.
              </div>
            ) : (
              inquiries.data.map((inquiry) => {
                const statusCfg =
                  STATUS_CONFIG[inquiry.status] || STATUS_CONFIG.new;
                return (
                  <div key={inquiry.id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold break-words text-neutral-900">
                          {inquiry.name}
                        </div>
                        <div className="mt-1 flex flex-col gap-1 text-xs text-neutral-500">
                          <a
                            href={`mailto:${inquiry.email}`}
                            className="inline-flex min-w-0 items-center gap-1.5 hover:text-teal-600 hover:underline"
                          >
                            <Mail size={12} className="shrink-0" />
                            <span className="truncate">{inquiry.email}</span>
                          </a>
                          {inquiry.phone && (
                            <a
                              href={`tel:${inquiry.phone}`}
                              className="inline-flex items-center gap-1.5 text-neutral-500 hover:text-teal-600 hover:underline"
                            >
                              <Phone size={12} className="shrink-0" />
                              <span>{inquiry.phone}</span>
                            </a>
                          )}
                        </div>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusCfg.bg} ${statusCfg.text} ${statusCfg.border}`}
                      >
                        {statusCfg.label}
                      </span>
                    </div>

                    <p className="line-clamp-2 text-xs leading-relaxed break-words text-neutral-600">
                      {inquiry.message}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-neutral-500">
                        {formatInquiryDate(inquiry.created_at)}
                      </span>
                      <InquiryActionButtons
                        inquiry={inquiry}
                        onView={openDetailModal}
                        onDelete={confirmDelete}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop / Tablet Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm text-neutral-600">
              <thead className="border-b border-neutral-200 bg-neutral-50/80 text-xs font-semibold tracking-wider text-neutral-500 uppercase">
                <tr>
                  <th className="px-4 py-3.5 lg:px-6 lg:py-4">
                    Dealer / Contact
                  </th>
                  <th className="px-4 py-3.5 lg:px-6 lg:py-4">
                    Message Snippet
                  </th>
                  <th className="px-4 py-3.5 lg:px-6 lg:py-4">Status</th>
                  <th className="px-4 py-3.5 lg:px-6 lg:py-4">Date</th>
                  <th className="px-4 py-3.5 text-right lg:px-6 lg:py-4">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {inquiries.data.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-neutral-500"
                    >
                      No dealer inquiries found.
                    </td>
                  </tr>
                ) : (
                  inquiries.data.map((inquiry) => {
                    const statusCfg =
                      STATUS_CONFIG[inquiry.status] || STATUS_CONFIG.new;
                    return (
                      <tr
                        key={inquiry.id}
                        className="transition-colors hover:bg-neutral-50/70"
                      >
                        <td className="px-4 py-3.5 lg:px-6 lg:py-4">
                          <div className="font-medium text-neutral-900">
                            {inquiry.name}
                          </div>
                          <div className="mt-0.5 flex flex-col gap-0.5 text-xs text-neutral-500">
                            <a
                              href={`mailto:${inquiry.email}`}
                              className="inline-flex max-w-[220px] items-center gap-1 hover:text-teal-600 hover:underline"
                            >
                              <Mail size={12} className="shrink-0" />
                              <span className="truncate">{inquiry.email}</span>
                            </a>
                            {inquiry.phone && (
                              <span className="inline-flex items-center gap-1 text-neutral-500">
                                <Phone size={12} className="shrink-0" />
                                <span>{inquiry.phone}</span>
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="max-w-xs px-4 py-3.5 lg:px-6 lg:py-4">
                          <p className="line-clamp-2 text-xs break-words text-neutral-600">
                            {inquiry.message}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap lg:px-6 lg:py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusCfg.bg} ${statusCfg.text} ${statusCfg.border}`}
                          >
                            {statusCfg.label}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs whitespace-nowrap text-neutral-500 lg:px-6 lg:py-4">
                          {formatInquiryDate(inquiry.created_at)}
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap lg:px-6 lg:py-4">
                          <InquiryActionButtons
                            inquiry={inquiry}
                            onView={openDetailModal}
                            onDelete={confirmDelete}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <Pagination
            paginator={inquiries}
            className="border-t border-neutral-200 px-4 py-4 sm:px-6"
          />
        </div>
      </div>

      {/* Details Modal */}
      <Dialog
        open={!!selectedInquiry}
        onOpenChange={(open) => !open && setSelectedInquiry(null)}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto p-4 sm:max-w-lg sm:p-6">
          <DialogHeader className="pr-6 text-left">
            <DialogTitle>Dealer Partnership Inquiry</DialogTitle>
            <DialogDescription>
              Review the inquiry details and update follow-up status.
            </DialogDescription>
          </DialogHeader>

          {selectedInquiry && (
            <div className="space-y-4 py-2">
              {/* Contact Box */}
              <div className="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3.5 text-sm sm:p-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-base font-semibold break-words text-neutral-900">
                    {selectedInquiry.name}
                  </span>
                  <span className="shrink-0 text-xs text-neutral-500">
                    {new Date(selectedInquiry.created_at).toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 text-xs text-neutral-600">
                  <a
                    href={`mailto:${selectedInquiry.email}`}
                    className="inline-flex min-w-0 items-center gap-1 font-medium break-all text-teal-600 hover:underline"
                  >
                    <Mail size={13} className="shrink-0" />
                    {selectedInquiry.email}
                  </a>
                  {selectedInquiry.phone && (
                    <a
                      href={`tel:${selectedInquiry.phone}`}
                      className="inline-flex items-center gap-1 font-medium text-neutral-700 hover:underline"
                    >
                      <Phone size={13} className="shrink-0" />
                      {selectedInquiry.phone}
                    </a>
                  )}
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700 uppercase">
                  Message
                </label>
                <div className="max-h-48 overflow-y-auto rounded-lg border border-neutral-200 bg-white p-3.5 text-sm leading-relaxed break-words whitespace-pre-line text-neutral-800">
                  {selectedInquiry.message}
                </div>
              </div>

              {/* Status & Notes */}
              <div className="space-y-3 pt-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700 uppercase">
                    Follow-Up Status
                  </label>
                  <select
                    value={updateStatus}
                    onChange={(e) => setUpdateStatus(e.target.value)}
                    className="w-full rounded-lg border border-neutral-200 bg-white p-2 text-base text-neutral-800 outline-none focus:border-teal-500 sm:text-sm"
                  >
                    <option value="new">New Inquiry</option>
                    <option value="contacted">Contacted</option>
                    <option value="resolved">Resolved / Approved</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700 uppercase">
                    Admin Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add private internal notes (e.g. Followed up on WA, sent catalog)..."
                    className="w-full rounded-lg border border-neutral-200 p-2.5 text-base text-neutral-800 outline-none placeholder:text-sm focus:border-teal-500 sm:text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <button
                type="button"
                className="w-full cursor-pointer rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 sm:w-auto"
              >
                Cancel
              </button>
            </DialogClose>
            <button
              type="button"
              onClick={handleSaveClick}
              className="w-full cursor-pointer rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 sm:w-auto"
            >
              Save Changes
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto p-5 sm:max-w-sm sm:p-6">
          <DialogHeader>
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertTriangle size={24} />
            </div>
            <DialogTitle className="text-center">Delete Inquiry?</DialogTitle>
            <DialogDescription className="text-center">
              Are you sure you want to delete inquiry from{' '}
              <strong>{inquiryToDelete?.name}</strong>? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row gap-2.5 sm:justify-center">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="flex-1 cursor-pointer rounded-lg border border-neutral-200 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="flex-1 cursor-pointer rounded-lg bg-red-600 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Delete
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Save Changes Dialog */}
      <ConfirmDialog
        open={showSaveConfirmDialog}
        onOpenChange={setShowSaveConfirmDialog}
        title={t('admin.dealer_inquiries.confirm_save_title')}
        description={t('admin.dealer_inquiries.confirm_save_desc')}
        confirmText={t('admin.dealer_inquiries.confirm_save_button')}
        cancelText={t('common.cancel')}
        variant="default"
        isLoading={isSaving}
        onConfirm={confirmSaveStatus}
      />
    </AdminLayout>
  );
}
