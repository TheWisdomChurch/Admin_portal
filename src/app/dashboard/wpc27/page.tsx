'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Users,
  Mail,
  Copy,
  Check,
  ExternalLink,
  Search,
  RefreshCw,
  Download,
  Globe,
  Calendar,
  MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { apiClient } from '@/lib/api';
import { getServerErrorMessage } from '@/lib/serverValidation';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import type { AdminEmailMarketingFormItem } from '@/lib/types';

const WPC_WEB_BASE_URL =
  process.env.NEXT_PUBLIC_WPC_WEB_URL || 'http://localhost:3027';

const DEDICATED_LINKS = [
  {
    id: 'arena',
    label: '3D Interactive Arena (Main)',
    path: '/',
    description: 'Full-viewport 3D Honour Garden experience with ambient worship sound.',
  },
  {
    id: 'simple',
    label: 'Editorial Simple View (Ad Landing Page)',
    path: '/simple',
    description: 'High-conversion long-scroll page with live countdown to 25 March 2027.',
  },
  {
    id: 'register',
    label: 'Direct Registration Gate',
    path: '/?at=gate',
    description: 'Opens the 3D Arena zoomed straight into the Registration drawer.',
  },
  {
    id: 'dp',
    label: 'Personalized “I Will Be Attending” DP',
    path: '/dp',
    description: 'Viral social flyer generator for WhatsApp, Instagram, and X.',
  },
  {
    id: 'schedule',
    label: 'Programme & Calendar Export',
    path: '/?at=board',
    description: '4-day schedule (Thu 25 – Sun 28 March 2027) with .ics Add to Calendar.',
  },
];

export default function Wpc27CommandHubPage() {
  const [forms, setForms] = useState<AdminEmailMarketingFormItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const res = await apiClient.listEmailMarketingForms({ page: 1, limit: 50 });
      setForms(res.data || []);
    } catch (error) {
      toast.error(getServerErrorMessage(error, 'Failed to load WPC ’27 audience data.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  const wpcForm = useMemo(() => {
    return forms.find((f) => {
      const title = (f.formTitle || '').toLowerCase();
      return (
        title.includes('wpc') ||
        title.includes('wisdom power') ||
        title.includes('almighty god')
      );
    });
  }, [forms]);

  const filteredForms = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return forms;
    return forms.filter((f) => (f.formTitle || '').toLowerCase().includes(q));
  }, [forms, search]);

  function copyLink(id: string, path: string) {
    const fullUrl = `${WPC_WEB_BASE_URL.replace(/\/$/, '')}${path}`;
    void navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    toast.success('Dedicated link copied to clipboard.');
    setTimeout(() => setCopiedId(null), 2000);
  }

  function exportSummaryCsv() {
    const rows = [
      ['Form Title', 'Published', 'Unique Recipients', 'Valid Emails', 'Total Submissions'],
      ...filteredForms.map((f) => [
        `"${(f.formTitle || '').replace(/"/g, '""')}"`,
        f.isPublished ? 'Published' : 'Draft',
        String(f.uniqueRecipients ?? 0),
        String(f.validRecipients ?? 0),
        String(f.totalSubmissions ?? 0),
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wpc27-audiences-summary.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-(--color-accent-primary)">
            <Sparkles className="h-3.5 w-3.5" />
            Wisdom Power Conference ’27 · Command Hub
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-(--color-text-primary)">
            WPC ’27 — The Almighty God
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-(--color-text-tertiary)">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> 25–28 March 2027
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> Honour Garden, Alasia, Lekki–Epe Expressway
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => void loadData()}
            icon={<RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>
          {wpcForm && (
            <Link href={`/dashboard/forms/${encodeURIComponent(wpcForm.formId)}/response-email`}>
              <Button variant="outline" icon={<Sparkles className="h-4 w-4" />}>
                Edit Confirmation Email
              </Button>
            </Link>
          )}
          <Link
            href={
              wpcForm
                ? `/dashboard/email-marketing?formId=${encodeURIComponent(wpcForm.formId)}`
                : '/dashboard/email-marketing'
            }
          >
            <Button icon={<Mail className="h-4 w-4" />}>
              Email WPC ’27 Registrants
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-(--color-text-tertiary)">
            WPC ’27 Registrants
          </p>
          <p className="mt-2 text-3xl font-bold text-(--color-text-primary)">
            {wpcForm ? wpcForm.uniqueRecipients.toLocaleString() : '0'}
          </p>
          <p className="mt-1 text-xs text-(--color-text-tertiary)">
            {wpcForm
              ? `Synced from "${wpcForm.formTitle}"`
              : 'Create or publish form with slug "wpc-2027" to sync live registrations'}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-(--color-text-tertiary)">
            Reachable Email Audience
          </p>
          <p className="mt-2 text-3xl font-bold text-(--color-text-primary)">
            {wpcForm ? wpcForm.validRecipients.toLocaleString() : '0'}
          </p>
          <p className="mt-1 text-xs text-(--color-text-tertiary)">
            Verified emails ready in Email Marketing
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-(--color-text-tertiary)">
            Standalone Web App
          </p>
          <p className="mt-2 text-lg font-bold text-(--color-text-primary) truncate">
            {WPC_WEB_BASE_URL}
          </p>
          <a
            href={WPC_WEB_BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-(--color-accent-primary) hover:underline"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Open Live 3D Experience</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </Card>
      </div>

      {/* Dedicated Ad & Campaign Links */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-(--color-text-primary)">
              Dedicated Ad & Campaign Links
            </h2>
            <p className="text-xs text-(--color-text-tertiary)">
              Use these links across Instagram/Meta ads, WhatsApp broadcasts, and email campaigns. Add <code>?utm_source=instagram</code> to track ad ROI.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {DEDICATED_LINKS.map((item) => {
            const fullUrl = `${WPC_WEB_BASE_URL.replace(/\/$/, '')}${item.path}`;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-(--color-border-secondary) bg-(--color-background-secondary) p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-(--color-text-primary)">
                    {item.label}
                  </p>
                  <p className="text-xs text-(--color-text-tertiary) truncate mt-0.5">
                    {item.description}
                  </p>
                  <p className="text-[11px] font-mono text-(--color-accent-primary) truncate mt-1">
                    {fullUrl}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="outline"
                    onClick={() => copyLink(item.id, item.path)}
                    icon={
                      copiedId === item.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )
                    }
                  >
                    {copiedId === item.id ? 'Copied' : 'Copy'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Connected Registration Forms & Email Audiences */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-(--color-text-primary)">
              Registration Audiences (Synced to Email Marketing)
            </h2>
            <p className="text-xs text-(--color-text-tertiary)">
              Click any form to inspect registrants or launch a targeted Email Marketing campaign.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="h-4 w-4 text-(--color-text-tertiary) absolute left-3 top-1/2 -translate-y-1/2" />
              {/* eslint-disable-next-line no-restricted-syntax -- compact inline table filter input */}
              <input
                type="text"
                placeholder="Filter audiences..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-lg border border-(--color-border-primary) bg-(--color-background-secondary) pl-9 pr-3 py-1.5 text-xs text-(--color-text-primary) focus:outline-none"
              />
            </div>
            <Button variant="outline" onClick={exportSummaryCsv} icon={<Download className="h-3.5 w-3.5" />}>
              Export CSV
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-(--color-border-secondary) text-xs uppercase text-(--color-text-tertiary)">
                <th className="py-2.5 pr-4">Audience / Form</th>
                <th className="py-2.5 px-4">Registrants</th>
                <th className="py-2.5 px-4">Valid Emails</th>
                <th className="py-2.5 pl-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--color-border-secondary)">
              {filteredForms.map((form) => (
                <tr key={form.formId}>
                  <td className="py-3 pr-4 font-medium text-(--color-text-primary)">
                    {form.formTitle}
                  </td>
                  <td className="py-3 px-4 text-(--color-text-secondary)">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      {form.uniqueRecipients.toLocaleString()}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-(--color-text-secondary)">
                    {form.validRecipients.toLocaleString()}
                  </td>
                  <td className="py-3 pl-4 text-right space-x-2 whitespace-nowrap">
                    <Link
                      href={`/dashboard/forms/${form.formId}/submissions`}
                      className="text-xs font-semibold text-(--color-text-secondary) hover:text-(--color-text-primary)"
                    >
                      View Registrants
                    </Link>
                    <Link
                      href={`/dashboard/email-marketing?formId=${encodeURIComponent(form.formId)}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-(--color-accent-primary) px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                    >
                      <Mail className="h-3 w-3" />
                      <span>Email Audience</span>
                    </Link>
                  </td>
                </tr>
              ))}
              {!loading && filteredForms.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-xs text-(--color-text-tertiary)">
                    No registration audiences found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
