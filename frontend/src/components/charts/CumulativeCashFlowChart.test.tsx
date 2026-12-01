import { describe, expect, it } from 'vitest';

import { renderWithProviders, screen, setupUser, within } from '@/test/utils';
import { CumulativeCashFlowChart } from './CumulativeCashFlowChart';

describe('CumulativeCashFlowChart', () => {
  it('shows the selected month and makes exact monthly values available', async () => {
    const user = setupUser();
    const data = [
      { month: '2025-01', income_minor: 0, expense_minor: 90000, net_minor: -90000, cumulative_minor: -10000 },
      { month: '2025-02', income_minor: 0, expense_minor: 0, net_minor: 0, cumulative_minor: -10000 },
    ];
    renderWithProviders(<CumulativeCashFlowChart data={data} currency="CNY" />);

    expect(screen.getByText('Through Feb 25')).toBeInTheDocument();
    expect(screen.getByText('Through Feb 25').parentElement).toHaveTextContent('-¥100.00');
    expect(screen.getByText(/including earlier months/i)).toBeInTheDocument();
    expect(screen.getByText(/opening balances and transfers are excluded/i)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /cumulative cash flow through Feb 25/i })).toBeInTheDocument();
    await user.click(screen.getByText('View monthly values'));
    const table = screen.getByRole('table');
    expect(within(table).getByText('Jan 25')).toBeInTheDocument();
    expect(within(table).getByText('Feb 25')).toBeInTheDocument();
    expect(within(table).getAllByText('-¥100.00')).toHaveLength(2);
  });
});
