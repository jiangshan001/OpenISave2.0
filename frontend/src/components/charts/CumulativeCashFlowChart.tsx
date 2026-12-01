import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { MoneyText } from '@/components/common/MoneyText';
import { useChartPalette } from '@/theme/themeContext';
import type { CurrencyCode } from '@/types';
import type { ReportCashFlowPoint } from '@/types/dashboard';
import { formatMonthKey } from '@/utils/dates';
import { formatCompact, formatMoney } from '@/utils/money';
import { ChartTooltip } from './ChartTooltip';
import { prefersReducedMotion } from './chartTheme';

interface CumulativeCashFlowChartProps {
  data: ReportCashFlowPoint[];
  currency: CurrencyCode;
}

export function CumulativeCashFlowChart({ data, currency }: CumulativeCashFlowChartProps) {
  const palette = useChartPalette();
  const latest = data.at(-1);
  const rows = data.map((point) => ({
    month: formatMonthKey(point.month),
    cumulative: point.cumulative_minor,
  }));
  const tick = { fontSize: 11.5, fill: palette.axis };

  return (
    <div>
      <div className="oi-cumulative-intro">
        <p className="oi-cumulative-description">
          Recorded income minus expenses since the beginning, including earlier months.
          Opening balances and transfers are excluded; this is not an account balance.
        </p>
        {latest ? (
          <div className="oi-cumulative-total">
            <span>Through {formatMonthKey(latest.month)}</span>
            <MoneyText amountMinor={latest.cumulative_minor} currency={currency} size="lg" strong tone="auto" />
          </div>
        ) : null}
      </div>
      {latest ? (
        <div
          className="oi-chart-body"
          role="img"
          aria-label={`Cumulative cash flow through ${formatMonthKey(latest.month)}: ${formatMoney(latest.cumulative_minor, currency)}.`}
        >
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={rows} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={palette.grid} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={tick} dy={6} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={tick}
                width={76}
                domain={[(min: number) => Math.min(0, min), (max: number) => Math.max(0, max)]}
                tickFormatter={(value: number) => formatCompact(Math.round(value), currency)}
              />
              <ReferenceLine y={0} stroke={palette.axis} strokeDasharray="4 4" />
              <Tooltip
                cursor={{ stroke: palette.axis, strokeDasharray: '3 3' }}
                content={<ChartTooltip format={(value) => formatMoney(Math.round(value), currency)} />}
              />
              <Line
                type="linear"
                dataKey="cumulative"
                name="Cumulative cash flow"
                stroke={palette.net}
                strokeWidth={2.5}
                dot={{ r: 3, fill: palette.dotFill, stroke: palette.net, strokeWidth: 2 }}
                activeDot={{ r: 4.5, fill: palette.net, stroke: palette.dotFill, strokeWidth: 2 }}
                isAnimationActive={!prefersReducedMotion()}
                animationDuration={500}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : null}
      {latest ? (
        <details className="oi-cumulative-details">
          <summary>View monthly values</summary>
          <table>
            <thead><tr><th scope="col">Month</th><th scope="col">Cumulative cash flow</th></tr></thead>
            <tbody>
              {data.map((point) => (
                <tr key={point.month}>
                  <th scope="row">{formatMonthKey(point.month)}</th>
                  <td>{formatMoney(point.cumulative_minor, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      ) : null}
    </div>
  );
}
