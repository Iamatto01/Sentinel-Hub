'use client';

import Link from 'next/link';
import type { V5BreakdownItem, V5DashboardSummary } from '@/lib/v5-rfq-server';
import type { RfqStageValue } from '@/lib/v5-rfq';

interface V5DashboardChartsProps {
  dashboard: V5DashboardSummary;
  onNewRfq: () => void;
  onSelectStage: (stage: RfqStageValue) => void;
}

const CHART_STAGES: Array<{ stage: RfqStageValue; color: string }> = [
  { stage: 'RFQ', color: '#84cc6b' },
  { stage: 'QUO', color: '#f4b8c1' },
  { stage: 'PO', color: '#f59e0b' },
  { stage: 'INV', color: '#2563eb' },
  { stage: 'PYMT', color: '#2e7d32' },
  { stage: 'LOST', color: '#ef4444' },
];

const PIE_PALETTE = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#06b6d4',
  '#ec4899',
  '#64748b',
  '#84cc16',
  '#f97316',
  '#14b8a6',
];

function computeNiceCeiling(maxVal: number, step: number): number {
  if (maxVal <= 0) return step * 3;
  return Math.max(step * 3, Math.ceil(maxVal / step) * step);
}

function buildPieSlices(items: V5BreakdownItem[]) {
  const total = items.reduce((sum, i) => sum + i.count, 0);
  if (total === 0) return [];

  let currentAngle = -Math.PI / 2;
  return items.map((item, idx) => {
    const ratio = item.count / total;
    const sweep = ratio * Math.PI * 2;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sweep;
    currentAngle = endAngle;

    const r = 64;
    const cx = 74;
    const cy = 74;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = sweep > Math.PI ? 1 : 0;

    return {
      ...item,
      color: PIE_PALETTE[idx % PIE_PALETTE.length],
      isFullCircle: ratio >= 0.9999,
      path: `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`,
    };
  });
}

function BreakdownCard({
  title,
  countLabel,
  totalValue,
  items,
}: {
  title: string;
  countLabel: string;
  totalValue: number;
  items: V5BreakdownItem[];
}) {
  const slices = buildPieSlices(items);

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid var(--line)',
        borderRadius: 16,
        padding: 18,
        display: 'grid',
        gap: 14,
        alignContent: 'start',
      }}
    >
      <div
        style={{
          textAlign: 'center',
          fontSize: 16,
          fontWeight: 800,
          letterSpacing: '0.03em',
          color: 'var(--text)',
        }}
      >
        {title}
      </div>

      {/* Pie Chart + Top Slice Legend */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          flexWrap: 'wrap',
        }}
      >
        <svg
          width="148"
          height="148"
          viewBox="0 0 148 148"
          role="img"
          aria-label={`${title} breakdown pie chart`}
        >
          {slices.length === 0 ? (
            <circle cx="74" cy="74" r="64" fill="#e2e8f0" />
          ) : slices.length === 1 || slices[0].isFullCircle ? (
            <circle cx="74" cy="74" r="64" fill={slices[0].color} />
          ) : (
            slices.map((s) => (
              <path
                key={s.label}
                d={s.path}
                fill={s.color}
                stroke="#ffffff"
                strokeWidth="1.5"
              >
                <title>{`${s.label}: ${s.count} (${s.pct}%)`}</title>
              </path>
            ))
          )}
        </svg>

        <div style={{ display: 'grid', gap: 5, minWidth: 112 }}>
          {slices.slice(0, 6).map((s) => (
            <div
              key={s.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 13,
                color: 'var(--text)',
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: s.color,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontWeight: 600,
                  maxWidth: 96,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                title={s.label}
              >
                {s.label}
              </span>
              <span style={{ color: 'var(--muted)', marginLeft: 'auto' }}>{s.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Exact Sheet Breakdown Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ borderBottom: '2px solid var(--line)' }}>
            <th
              style={{
                textAlign: 'left',
                padding: '6px 4px',
                color: '#1d4ed8',
                fontWeight: 800,
              }}
            >
              {countLabel}
            </th>
            <th
              style={{
                textAlign: 'right',
                padding: '6px 4px',
                color: '#1d4ed8',
                fontWeight: 800,
              }}
            >
              {totalValue}
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.label} style={{ borderBottom: '1px solid #f1f5f9' }}>
              <td style={{ padding: '5px 4px', color: 'var(--text)', fontWeight: 500 }}>
                {item.label}
              </td>
              <td style={{ padding: '5px 4px', textAlign: 'right', fontWeight: 700 }}>
                {item.count}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function V5DashboardCharts({
  dashboard,
  onNewRfq,
  onSelectStage,
}: V5DashboardChartsProps) {
  const stageMax = Math.max(
    ...CHART_STAGES.map((c) => dashboard.stages[c.stage]?.count ?? 0),
    1
  );
  const stageCeiling = computeNiceCeiling(stageMax, 20);

  const leadCeiling = computeNiceCeiling(dashboard.totalLeadCount, 50);

  const openByMax = Math.max(...dashboard.openBySummary.map((o) => o.count), 1);
  const openByCeiling = computeNiceCeiling(openByMax, 25);

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      {/* Row 1: 3 Bar Charts matching V5 DB Dashboard */}
      <div style={{ overflowX: 'auto', minWidth: 0 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(280px, 1.35fr) minmax(140px, 0.5fr) minmax(300px, 1.6fr)',
            gap: 16,
            minWidth: 740,
          }}
        >
        {/* 1) Stage Pipeline Bar Chart */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid var(--line)',
            borderRadius: 16,
            padding: 18,
            display: 'grid',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)' }}>
            Pipeline Stage Count
          </div>
          <div
            style={{
              height: 190,
              display: 'flex',
              alignItems: 'flex-end',
              gap: 10,
              padding: '18px 8px 6px',
              borderBottom: '2px solid #cbd5e1',
              backgroundImage:
                'repeating-linear-gradient(to top, transparent, transparent 43px, #f1f5f9 44px)',
            }}
          >
            {CHART_STAGES.map(({ stage, color }) => {
              const count = dashboard.stages[stage]?.count ?? 0;
              const pct = Math.max(count > 0 ? 4 : 0, Math.round((count / stageCeiling) * 100));
              return (
                <button
                  key={stage}
                  type="button"
                  onClick={() => onSelectStage(stage)}
                  title={`Open ${stage} (${count})`}
                  style={{
                    flex: 1,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: 4,
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--text)' }}>
                    {count}
                  </span>
                  <div
                    style={{
                      width: '74%',
                      maxWidth: 44,
                      height: `${pct}%`,
                      background: color,
                      borderRadius: '6px 6px 0 0',
                      transition: 'height 0.2s ease',
                    }}
                  />
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 10, padding: '0 8px' }}>
            {CHART_STAGES.map(({ stage }) => (
              <div
                key={stage}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  fontSize: 13,
                  fontWeight: 700,
                  color: 'var(--muted)',
                }}
              >
                {stage}
              </div>
            ))}
          </div>
        </div>

        {/* 2) TOTAL LEAD Bar Chart */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid var(--line)',
            borderRadius: 16,
            padding: 18,
            display: 'grid',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', textAlign: 'center' }}>
            TOTAL LEAD
          </div>
          <div
            style={{
              height: 190,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              padding: '18px 8px 6px',
              borderBottom: '2px solid #cbd5e1',
              backgroundImage:
                'repeating-linear-gradient(to top, transparent, transparent 43px, #f1f5f9 44px)',
            }}
          >
            <div
              style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--text)' }}>
                {dashboard.totalLeadCount}
              </span>
              <div
                style={{
                  width: 48,
                  height: `${Math.max(8, Math.round((dashboard.totalLeadCount / leadCeiling) * 100))}%`,
                  background: '#cbd5e1',
                  borderRadius: '6px 6px 0 0',
                }}
              />
            </div>
          </div>
          <div
            style={{
              textAlign: 'center',
              fontSize: 13,
              fontWeight: 700,
              color: 'var(--muted)',
            }}
          >
            {dashboard.totalLeadCount} Leads
          </div>
        </div>

        {/* 3) OPEN BY Bar Chart */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid var(--line)',
            borderRadius: 16,
            padding: 18,
            display: 'grid',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)' }}>
            OPEN BY (Leads per Staff)
          </div>
          <div
            style={{
              height: 190,
              display: 'flex',
              alignItems: 'flex-end',
              gap: 8,
              padding: '18px 8px 6px',
              borderBottom: '2px solid #cbd5e1',
              backgroundImage:
                'repeating-linear-gradient(to top, transparent, transparent 43px, #f1f5f9 44px)',
            }}
          >
            {dashboard.openBySummary.map((row) => {
              const pct = Math.max(
                row.count > 0 ? 4 : 0,
                Math.round((row.count / openByCeiling) * 100)
              );
              return (
                <div
                  key={row.name}
                  style={{
                    flex: 1,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--text)' }}>
                    {row.count > 0 ? row.count : ''}
                  </span>
                  <div
                    style={{
                      width: '72%',
                      maxWidth: 36,
                      height: `${pct}%`,
                      background: row.count > 0 ? '#cbd5e1' : 'transparent',
                      borderRadius: '6px 6px 0 0',
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 8, padding: '0 8px' }}>
            {dashboard.openBySummary.map((row) => (
              <div
                key={row.name}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--muted)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                title={row.name}
              >
                {row.name.toUpperCase()}
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>

      {/* Row 2: V5 Shortcut Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: 10,
        }}
      >
        <button
          type="button"
          onClick={onNewRfq}
          style={{
            minHeight: 44,
            borderRadius: 10,
            border: '1px solid #0f172a',
            background: '#0f172a',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: 15,
            cursor: 'pointer',
          }}
        >
          New RFQ
        </button>

        <Link
          href="/portal/reports"
          style={{
            minHeight: 44,
            borderRadius: 10,
            border: '1px solid var(--line)',
            borderBottom: '4px solid #f4b8c1',
            background: '#ffffff',
            color: 'var(--text)',
            fontWeight: 700,
            fontSize: 15,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
        >
          Progress
        </Link>

        <Link
          href="/portal/calibration"
          style={{
            minHeight: 44,
            borderRadius: 10,
            border: '1px solid var(--line)',
            borderBottom: '4px solid #facc15',
            background: '#ffffff',
            color: 'var(--text)',
            fontWeight: 700,
            fontSize: 15,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
        >
          Report
        </Link>

        <Link
          href="/portal"
          style={{
            minHeight: 44,
            borderRadius: 10,
            border: '1px solid var(--line)',
            borderBottom: '4px solid #2563eb',
            background: '#ffffff',
            color: '#1d4ed8',
            fontWeight: 700,
            fontSize: 15,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
        >
          OSHone
        </Link>

        <Link
          href="/"
          style={{
            minHeight: 44,
            borderRadius: 10,
            border: '1px solid var(--line)',
            borderBottom: '4px solid #0284c7',
            background: '#ffffff',
            color: '#1d4ed8',
            fontWeight: 700,
            fontSize: 15,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
        >
          Website
        </Link>

        <a
          href="https://app.mysyarikat.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            minHeight: 44,
            borderRadius: 10,
            border: '1px solid var(--line)',
            borderBottom: '4px solid #0d9488',
            background: '#ffffff',
            color: '#1d4ed8',
            fontWeight: 700,
            fontSize: 15,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
        >
          MySyarikat
        </a>

        <a
          href="https://app.niagawan.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            minHeight: 44,
            borderRadius: 10,
            border: '1px solid var(--line)',
            borderBottom: '4px solid #1e3a8a',
            background: '#ffffff',
            color: '#1d4ed8',
            fontWeight: 700,
            fontSize: 15,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
        >
          Niagawan
        </a>
      </div>

      {/* Row 3: 4 Breakdown Pie Charts + Count Tables */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
          gap: 16,
        }}
      >
        <BreakdownCard
          title="INTRODUCER"
          countLabel="TOTAL LIST"
          totalValue={dashboard.totalLeadCount}
          items={dashboard.byIntroducer}
        />
        <BreakdownCard
          title="SOURCE"
          countLabel="TOTAL LIST"
          totalValue={dashboard.totalLeadCount}
          items={dashboard.bySource}
        />
        <BreakdownCard
          title="JOB CODE"
          countLabel="JOB CODE"
          totalValue={dashboard.byJobCode.length}
          items={dashboard.byJobCode}
        />
        <BreakdownCard
          title="STATE"
          countLabel="STATE"
          totalValue={dashboard.byState.length}
          items={dashboard.byState}
        />
      </div>
    </div>
  );
}
