import ComingSoonSection from '@/components/admin/ComingSoonSection';
import Pagination from '@/components/pagination';
import AdminLayout from '@/layouts/admin/admin-layout';
import { Head, Link, router } from '@inertiajs/react';
import { Eye, Mail, Phone, Search, ShoppingBag, User } from 'lucide-react';
import { useState } from 'react';

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  orders_count: number;
  total_spent: string;
  last_order: string | null;
  created_at: string;
}

interface CustomersIndexProps {
  customers: {
    data: Customer[];
    links: Array<{ url: string | null; label: string; active: boolean }>;
    current_page: number;
    last_page: number;
    from: number;
    to: number;
    total: number;
  };
  filters?: { filter?: Record<string, string> };
}

const DEMO_CUSTOMERS: Customer[] = [
  {
    id: 1,
    name: 'Adnan Buyung',
    email: 'adnan@example.com',
    phone: '+62 812-3456-7890',
    orders_count: 5,
    total_spent: 'Rp 12.500.000',
    last_order: '2026-08-20',
    created_at: '2026-01-15',
  },
  {
    id: 2,
    name: 'Siti Rahmawati',
    email: 'siti@example.com',
    phone: '+62 813-9876-5432',
    orders_count: 3,
    total_spent: 'Rp 8.200.000',
    last_order: '2026-08-18',
    created_at: '2026-02-10',
  },
  {
    id: 3,
    name: 'Budi Santoso',
    email: 'budi@example.com',
    phone: '+62 856-1122-3344',
    orders_count: 8,
    total_spent: 'Rp 24.100.000',
    last_order: '2026-08-22',
    created_at: '2025-11-05',
  },
  {
    id: 4,
    name: 'Dewi Lestari',
    email: 'dewi@example.com',
    phone: '+62 878-5566-7788',
    orders_count: 2,
    total_spent: 'Rp 4.500.000',
    last_order: '2026-07-30',
    created_at: '2026-03-01',
  },
  {
    id: 5,
    name: 'Eko Prasetyo',
    email: 'eko@example.com',
    phone: '+62 821-4433-2211',
    orders_count: 1,
    total_spent: 'Rp 2.100.000',
    last_order: '2026-08-01',
    created_at: '2026-04-12',
  },
];

export default function CustomersIndex({
  customers,
  filters,
}: CustomersIndexProps) {
  const filterName =
    filters?.filter && typeof filters.filter === 'object'
      ? filters.filter.name
      : '';
  const [search, setSearch] = useState(filterName || '');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.get('/admin/customers', search ? { 'filter[name]': search } : {}, {
      preserveState: true,
    });
  };

  const displayCustomers =
    customers?.data?.length > 0 ? customers.data : DEMO_CUSTOMERS;

  return (
    <AdminLayout
      breadcrumbs={[{ title: 'Customers', href: '/admin/customers' }]}
    >
      <Head title="Manage Customers - Coming Soon" />

      <ComingSoonSection>
        <div className="space-y-4 sm:space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-xl font-bold text-terra-900 sm:text-2xl">
              Manage Customers
            </h1>
            <p className="mt-0.5 text-xs text-terra-500 sm:mt-1 sm:text-sm">
              View and manage registered customer profiles
            </p>
          </div>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="rounded-2xl border border-terra-100 bg-white p-3.5 shadow-sm sm:p-4"
          >
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-terra-400 sm:h-5 sm:w-5" />
              <input
                type="text"
                placeholder="Search name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-terra-200 bg-sand-50 py-2.5 pr-4 pl-9 text-base text-terra-900 transition-all placeholder:text-sm placeholder:text-terra-400 focus:border-wood focus:ring-2 focus:ring-wood/50 focus:outline-none sm:pl-10 sm:text-sm"
              />
            </div>
          </form>

          {/* Customers Card List & Table */}
          <div className="overflow-hidden rounded-2xl border border-terra-100 bg-white shadow-sm">
            {/* Mobile Card List */}
            <div className="divide-y divide-terra-100 md:hidden">
              {displayCustomers.map((customer) => (
                <div key={customer.id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wood/10">
                        <User className="h-4 w-4 text-wood" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-terra-900">
                          {customer.name}
                        </p>
                        <p className="text-xs text-terra-500">
                          Joined {customer.created_at}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-terra-900">
                      {customer.total_spent}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-terra-600">
                    <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{customer.email}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1">
                      <ShoppingBag className="h-3.5 w-3.5 text-terra-400" />
                      {customer.orders_count} orders
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop / Tablet Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full">
                <thead className="border-b border-terra-100 bg-sand-50">
                  <tr>
                    <th className="px-4 py-3.5 text-left text-sm font-medium text-terra-600 lg:px-6 lg:py-4">
                      Customer
                    </th>
                    <th className="px-4 py-3.5 text-left text-sm font-medium text-terra-600 lg:px-6 lg:py-4">
                      Contact
                    </th>
                    <th className="px-4 py-3.5 text-left text-sm font-medium text-terra-600 lg:px-6 lg:py-4">
                      Orders
                    </th>
                    <th className="px-4 py-3.5 text-left text-sm font-medium text-terra-600 lg:px-6 lg:py-4">
                      Total Spent
                    </th>
                    <th className="px-4 py-3.5 text-left text-sm font-medium text-terra-600 lg:px-6 lg:py-4">
                      Last Order
                    </th>
                    <th className="px-4 py-3.5 text-right text-sm font-medium text-terra-600 lg:px-6 lg:py-4">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-terra-100">
                  {displayCustomers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="transition-colors hover:bg-sand-50/50"
                    >
                      <td className="px-4 py-3.5 lg:px-6 lg:py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-wood/10">
                            <User className="h-5 w-5 text-wood" />
                          </div>
                          <div>
                            <p className="font-medium text-terra-900">
                              {customer.name}
                            </p>
                            <p className="text-sm text-terra-500">
                              Joined {customer.created_at}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 lg:px-6 lg:py-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-terra-600">
                            <Mail className="h-4 w-4 shrink-0" />
                            <span className="max-w-[200px] truncate">
                              {customer.email}
                            </span>
                          </div>
                          {customer.phone && (
                            <div className="flex items-center gap-2 text-sm text-terra-600">
                              <Phone className="h-4 w-4 shrink-0" />
                              <span>{customer.phone}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap lg:px-6 lg:py-4">
                        <div className="flex items-center gap-2">
                          <ShoppingBag className="h-4 w-4 text-terra-400" />
                          <span className="font-medium text-terra-900">
                            {customer.orders_count}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-medium whitespace-nowrap text-terra-900 lg:px-6 lg:py-4">
                        {customer.total_spent}
                      </td>
                      <td className="px-4 py-3.5 text-sm whitespace-nowrap text-terra-600 lg:px-6 lg:py-4">
                        {customer.last_order || '-'}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap lg:px-6 lg:py-4">
                        <Link
                          href={`/admin/customers/${customer.id}`}
                          className="inline-flex rounded-lg p-2 text-terra-500 transition-colors hover:bg-terra-100"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              paginator={customers}
              className="border-t border-terra-100 px-4 py-4 sm:px-6"
            />
          </div>
        </div>
      </ComingSoonSection>
    </AdminLayout>
  );
}
