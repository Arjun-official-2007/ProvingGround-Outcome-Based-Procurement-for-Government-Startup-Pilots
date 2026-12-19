'use client';

/**
 * Entry point for independent-evaluator verification work.
 *
 * GET /independent-evaluators/me/applications returns two buckets —
 * needing_sandbox and needing_milestones_or_kpis — role-gated only. That is
 * the primary way in; manual ID entry remains a fallback for work outside
 * those queues, such as an application an officer flags directly.
 */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertStrip,
  DataCard,
  DocButton,
  DocInput,
  StatusBadge,
} from '@/components/shared/DesignSystem';
import { Card, PageHeader as Header, StatPill, Stepper } from '@/components/shared/design-system';
import { AppLayout } from '@/components/shared/AppLayout';
import { ApiErrorState, EmptyState, LoadingBlock } from '@/components/shared/States';
import { api } from '@/lib/api/client';
import { useQuery } from '@/lib/hooks/useApi';
import type { ApplicationRead } from '@/lib/types/api';
import { ArrowRight, Clock, FlaskConical, Gauge, Microscope } from 'lucide-react';

const RECENT_KEY = 'procurenext.ie.recent';

export default function IndependentEvaluatorApplicationsPage() {
  const router = useRouter();
  const [appId, setAppId] = useState('');
  const [recent, setRecent] = useState<number[]>([]);
  const work = useQuery(() => api.getMyIndependentEvaluatorApplications(), []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_KEY);
      if (raw) setRecent(JSON.parse(raw) as number[]);
    } catch {
      /* private mode or blocked storage — the page works without it */
    }
  }, []);

  const open = (id: number) => {
    try {
      const next = [id, ...recent.filter((item) => item !== id)].slice(0, 8);
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      setRecent(next);
    } catch {
      /* ignore */
    }
    router.push(`/independent-evaluator/applications/${id}`);
  };

  const needingSandbox = work.data?.needing_sandbox ?? [];
  const needingMilestonesOrKpis = work.data?.needing_milestones_or_kpis ?? [];
  const totalWork = needingSandbox.length + needingMilestonesOrKpis.length;

  return (
    <AppLayout allow="independent_evaluator">
      <div className="space-y-6 max-w-3xl">
        <Header
          line1="Verification"
          glyph={<Microscope className="w-5 h-5 text-[#18181B]" />}
          line1Tail="Work"
          subtitle="Applications waiting on a sandbox verdict, milestone review or KPI verdict."
        />

        <Card label="What opens" aside={<StatPill>per application</StatPill>}>
          <Stepper
            steps={[
              { label: 'Sandbox trial', state: 'application', tone: 'active' },
              { label: 'Milestones', state: 'contract', tone: 'pending' },
              { label: 'KPI verdicts', state: 'contract', tone: 'pending' },
            ]}
          />
        </Card>

        {work.loading && <LoadingBlock label="Loading your verification queue…" />}
        {work.error && <ApiErrorState error={work.error} onRetry={work.refetch} />}

        {work.data && totalWork === 0 && (
          <EmptyState
            title="Nothing waiting right now"
            hint="Selected applications needing a sandbox verdict, and contracted applications needing milestone or KPI review, will show up here."
          />
        )}

        {needingSandbox.length > 0 && (
          <DataCard>
            <div className="flex items-center justify-between gap-3 mb-1">
              <h3 className="text-sm font-bold text-[#18181B] flex items-center gap-2">
                <FlaskConical className="w-4 h-4" /> Needs sandbox
              </h3>
              <StatPill>{needingSandbox.length}</StatPill>
            </div>
            <p className="text-xs text-[#6B7280] mb-3">
              Selected applications waiting for a sandbox verdict.
            </p>
            <WorkList applications={needingSandbox} onOpen={open} />
          </DataCard>
        )}

        {needingMilestonesOrKpis.length > 0 && (
          <DataCard>
            <div className="flex items-center justify-between gap-3 mb-1">
              <h3 className="text-sm font-bold text-[#18181B] flex items-center gap-2">
                <Gauge className="w-4 h-4" /> Needs milestone / KPI review
              </h3>
              <StatPill>{needingMilestonesOrKpis.length}</StatPill>
            </div>
            <p className="text-xs text-[#6B7280] mb-3">
              Contracted applications with pilot evidence or KPI work outstanding.
            </p>
            <WorkList applications={needingMilestonesOrKpis} onOpen={open} />
          </DataCard>
        )}

        <DataCard>
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              const id = Number(appId.trim());
              if (Number.isFinite(id) && id > 0) open(id);
            }}
          >
            <div>
              <h3 className="text-sm font-bold text-[#18181B]">Open by id</h3>
              <p className="text-xs text-[#6B7280] mt-0.5">
                For an application outside the queues above. Sandbox trials attach to an
                application; milestones and KPI verdicts attach to its contract.
              </p>
            </div>

            <div className="flex gap-2 items-end max-w-sm">
              <div className="flex-1">
                <DocInput
                  lineStyle={false}
                  type="number"
                  min={1}
                  placeholder="Application id"
                  aria-label="Application id"
                  value={appId}
                  onChange={(event) => setAppId(event.target.value)}
                />
              </div>
              <DocButton
                type="submit"
                size="sm"
                variant="primary"
                role="independent_evaluator"
                disabled={!appId.trim()}
                icon={<ArrowRight className="w-3 h-3" />}
              >
                Open
              </DocButton>
            </div>
          </form>

          {recent.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[#F0F0EA]">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-2">
                <Clock className="w-3 h-3" /> Recently opened
              </div>
              <div className="flex flex-wrap gap-2">
                {recent.map((id) => (
                  <button
                    key={id}
                    onClick={() => open(id)}
                    className="px-4 py-2 rounded-full text-[11px] font-bold cursor-pointer transition-colors bg-white border border-[#E5E5E0] text-[#18181B] hover:bg-[#D7FD44] hover:border-[#C3EB30]"
                  >
                    Application #{id}
                  </button>
                ))}
              </div>
            </div>
          )}
        </DataCard>

        <AlertStrip
          type="info"
          title="Why some applications aren't listed"
          message="No assignment table exists for this role. The queues cover selected applications awaiting sandbox and contracted applications awaiting milestone or KPI work; anything else still needs its id."
        />
      </div>
    </AppLayout>
  );
}

const WorkList: React.FC<{
  applications: ApplicationRead[];
  onOpen: (id: number) => void;
}> = ({ applications, onOpen }) => (
  <div className="space-y-2">
    {applications.map((app) => (
      <Link
        key={app.id}
        href={`/independent-evaluator/applications/${app.id}`}
        onClick={() => onOpen(app.id)}
        className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E5E0] bg-[#F8F8F4] px-3 py-2.5 hover:border-[#18181B] transition-colors"
      >
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#18181B] truncate">
            {(app.technical_proposal?.title as string | undefined) ?? `Application #${app.id}`}
          </p>
          <p className="text-[10px] text-[#6B7280] mt-0.5">
            Application #{app.id} · Startup #{app.startup_id}
          </p>
        </div>
        <StatusBadge status={app.status} />
      </Link>
    ))}
  </div>
);
