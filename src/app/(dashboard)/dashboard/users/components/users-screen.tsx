'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Search,
  Users,
  Clock3,
  ShieldAlert,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Activity,
  ShieldCheck,
  Phone,
  MessageCircle,
  ExternalLink,
  UserRound,
  CalendarDays,
  Wallet,
} from 'lucide-react';
import { usersService, type AdminUser, type UserStatus } from '@/services/api/users.service';
import { toast } from 'sonner';
import { Field } from './field';
import { Tag } from './tag';

const format = (value?: string | null) =>
  value
    ? new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kolkata',
      }).format(new Date(value))
    : 'Never';

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'U';

const telHref = (value: string) => `tel:${value.replace(/[^+\d]/g, '')}`;
const whatsappHref = (value: string) => `https://wa.me/${value.replace(/\D/g, '')}`;

function Avatar({ user, size = 'md' }: { user: Pick<AdminUser, 'name' | 'avatarUrl'>; size?: 'sm' | 'md' | 'lg' }) {
  const dimensions = size === 'lg' ? 'h-20 w-20 text-xl' : size === 'sm' ? 'h-10 w-10 text-xs' : 'h-14 w-14 text-sm';
  return (
    <div className={`relative ${dimensions} shrink-0 overflow-hidden rounded-full border border-gray-200 bg-gray-100 grid place-items-center font-bold text-gray-500`}>
      {user.avatarUrl ? (
        <img
          src={user.avatarUrl}
          alt={`${user.name} profile photo`}
          className="h-full w-full object-cover object-center"
          referrerPolicy="no-referrer"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      ) : (
        initials(user.name)
      )}
    </div>
  );
}

function ContactValue({ value, kind }: { value?: string | null; kind: 'phone' | 'whatsapp' }) {
  if (!value) return <span className="text-gray-400">Not provided</span>;
  const href = kind === 'phone' ? telHref(value) : whatsappHref(value);
  return (
    <a className="inline-flex items-center gap-1.5 text-blue-700 hover:underline break-all" href={href}>
      {kind === 'phone' ? <Phone size={12} /> : <MessageCircle size={12} />}
      {value}
      <ExternalLink size={11} />
    </a>
  );
}

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [nextStatus, setNextStatus] = useState<UserStatus | null>(null);
  const pageSize = 8;

  const query = useQuery({
    queryKey: ['admin-users', page, search, filter],
    queryFn: () => usersService.list({ page, pageSize, search, status: filter }),
  });

  const detail = useQuery({
    queryKey: ['admin-user-detail', selected],
    queryFn: () => usersService.get(selected!),
    enabled: Boolean(selected),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status, reason: auditReason }: { id: string; status: UserStatus; reason: string }) =>
      usersService.setStatus(id, status, auditReason),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-user-detail'] });
      toast.success('User status updated');
      setNextStatus(null);
      setReason('');
    },
    onError: () => toast.error('Could not update user status'),
  });

  const stats = useMemo(
    () => ({ total: query.data?.total ?? 0, shown: query.data?.items.length ?? 0 }),
    [query.data],
  );
  const user = detail.data;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-lg font-semibold">User Management</div>
          <p className="subtle mt-1">View user profiles, contact details, activity, subscriptions and account status.</p>
        </div>
        <button onClick={() => query.refetch()} className="btn" type="button">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="stat-card">
          <Users size={17} className="text-gray-400" />
          <div className="stat-value">{stats.total}</div>
          <div className="stat-title">Matching users</div>
        </div>
        <div className="stat-card">
          <Activity size={17} className="text-gray-400" />
          <div className="stat-value">{stats.shown}</div>
          <div className="stat-title">Shown on page</div>
        </div>
        <div className="stat-card">
          <Clock3 size={17} className="text-gray-400" />
          <div className="mt-3 text-sm font-semibold">Asia/Kolkata</div>
          <div className="stat-title mt-2">Date &amp; time zone</div>
        </div>
      </div>

      <div className="panel-card">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="flex min-w-48 flex-1 items-center gap-2 rounded-xl border bg-white px-3">
            <Search size={15} className="text-gray-400" />
            <input
              className="w-full py-3 text-xs outline-none"
              aria-label="Search users"
              placeholder="Search name, email, phone or ID..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            aria-label="Filter account status"
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border bg-white p-3 text-xs"
          >
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>

        {query.isPending ? (
          <p className="py-10 text-sm text-gray-500">Loading users...</p>
        ) : query.isError ? (
          <div className="py-8 text-sm text-red-600">Unable to load users. Check the backend API and retry.</div>
        ) : (
          <>
            <div className="table-wrap overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th>USER</th>
                    <th>PHONE</th>
                    <th>PLAN</th>
                    <th>STATUS</th>
                    <th>JOINED</th>
                    <th>LAST LOGIN</th>
                    <th>DETAILS</th>
                  </tr>
                </thead>
                <tbody>
                  {query.data?.items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td>
                        <div className="flex min-w-52 items-center gap-3">
                          <Avatar user={item} size="sm" />
                          <div className="min-w-0">
                            <div className="truncate font-semibold">{item.name}</div>
                            <div className="truncate text-[10px] text-gray-400">{item.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="text-xs">{item.phone || '—'}</td>
                      <td>{item.plan}</td>
                      <td><Tag status={item.status} /></td>
                      <td>{format(item.joinedAt)}</td>
                      <td>{format(item.lastLoginAt)}</td>
                      <td>
                        <button
                          className="text-xs font-semibold underline"
                          type="button"
                          onClick={() => {
                            setSelected(item.id);
                            setReason('');
                            setNextStatus(null);
                          }}
                        >
                          View details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!query.data?.items.length && <p className="py-8 text-center text-sm text-gray-500">No users found.</p>}
            </div>
            <div className="flex items-center justify-between pt-4 text-xs text-gray-500">
              <span>{query.data?.total || 0} matching users</span>
              <div className="flex items-center gap-2">
                <button className="icon-btn" aria-label="Previous page" disabled={page === 1} onClick={() => setPage((value) => value - 1)}>
                  <ChevronLeft size={16} />
                </button>
                Page {page} / {Math.max(1, Math.ceil((query.data?.total || 0) / pageSize))}
                <button className="icon-btn" aria-label="Next page" disabled={page * pageSize >= (query.data?.total || 0)} onClick={() => setPage((value) => value + 1)}>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <section role="dialog" aria-modal="true" aria-label="User details" className="h-full w-full max-w-2xl overflow-y-auto bg-white p-5 shadow-xl sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">User details</h2>
                <p className="mt-1 text-xs text-gray-500">Live profile data from the shared User account.</p>
              </div>
              <button className="icon-btn" aria-label="Close details" onClick={() => setSelected(null)}>
                <X size={18} />
              </button>
            </div>

            {detail.isPending ? (
              <p className="mt-8 text-sm">Loading profile...</p>
            ) : detail.isError ? (
              <p className="mt-8 text-sm text-red-600">Could not load user details. Check the Admin API response.</p>
            ) : user ? (
              <>
                <div className="mt-6 flex flex-wrap items-center gap-4 border-b pb-5">
                  <Avatar user={user} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-semibold">{user.name}</div>
                    <div className="mt-1 break-all text-xs text-gray-500">{user.email}</div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Tag status={user.status} />
                      <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-semibold text-gray-600">{user.plan || 'No plan'}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><UserRound size={15} /> Profile information</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Full name" value={user.name} />
                    <Field label="Email address" value={<span className="break-all">{user.email}</span>} />
                    <Field label="Phone number" value={<ContactValue value={user.phone} kind="phone" />} />
                    <Field label="WhatsApp number" value={<ContactValue value={user.whatsappNumber} kind="whatsapp" />} />
                    <Field label="Career / Profession" value={user.career || 'Not provided'} />
                    <Field label="Country" value={user.country || 'Not provided'} />
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Wallet size={15} /> Account information</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="User ID" value={<span className="break-all">{user.id}</span>} />
                    <Field label="Current plan" value={user.plan || 'None'} />
                    <Field label="Account status" value={<Tag status={user.status} />} />
                    <Field label="Email verified" value={user.emailVerified ? 'Yes' : 'No'} />
                    <Field label="Credits" value={user.credits.toLocaleString('en-IN')} />
                    <Field label="AI requests" value={user.aiRequests.toLocaleString('en-IN')} />
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><CalendarDays size={15} /> Account activity</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Joined" value={format(user.joinedAt)} />
                    <Field label="Last login" value={format(user.lastLoginAt)} />
                    <Field label="Last activity" value={format(user.lastActiveAt)} />
                    <Field label="Subscription ends" value={format(user.subscriptionEndsAt)} />
                  </div>
                </div>

                <div className="mt-6 border-t pt-5">
                  <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={15} /> Account controls</h3>
                  <p className="mb-4 text-xs text-gray-500">A reason is required. Status updates are recorded by the backend audit log.</p>
                  <div className="flex flex-wrap gap-2">
                    {user.status !== 'ACTIVE' && <button className="btn" type="button" onClick={() => setNextStatus('ACTIVE')}><CheckCircle2 size={14} /> Activate</button>}
                    {user.status !== 'INACTIVE' && <button className="btn" type="button" onClick={() => setNextStatus('INACTIVE')}><ShieldCheck size={14} /> Deactivate</button>}
                    {user.status !== 'SUSPENDED' && <button className="btn" type="button" onClick={() => setNextStatus('SUSPENDED')}><ShieldAlert size={14} /> Suspend</button>}
                  </div>
                  {nextStatus && (
                    <div className="mt-4 rounded-xl border p-4">
                      <p className="mb-2 text-xs font-semibold">Confirm change to {nextStatus}</p>
                      <label className="text-xs">
                        Reason
                        <textarea className="mt-2 block w-full rounded-lg border p-3" rows={3} maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Enter an audit reason..." />
                      </label>
                      <div className="mt-3 flex gap-2">
                        <button className="btn primary" type="button" disabled={reason.trim().length < 5 || statusMutation.isPending} onClick={() => statusMutation.mutate({ id: user.id, status: nextStatus, reason: reason.trim() })}>Confirm status</button>
                        <button className="btn" type="button" onClick={() => setNextStatus(null)}>Cancel</button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}
