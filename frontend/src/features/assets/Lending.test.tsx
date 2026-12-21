import { expect, it, vi } from 'vitest';
import { api } from '@/api/client';
import { accountsApi } from '@/api/accounts';
import { makeAccount } from '@/test/fixtures';
import { renderWithProviders, screen, setupUser, waitFor } from '@/test/utils';
import { Lending } from './Lending';

it('records a partial collection in minor units against the selected loan', async () => {
  vi.spyOn(accountsApi, 'list').mockResolvedValue([makeAccount({ name: 'Wallet', id: 8 })]);
  vi.spyOn(api, 'get').mockResolvedValue([{ id: 7, name: 'Sam', date: '2025-01-01',
    currency: 'CNY', account_id: 9, original: 9000, outstanding: 8000 }]);
  const post = vi.spyOn(api, 'post').mockResolvedValue({});
  const user = setupUser();
  renderWithProviders(<Lending />);
  await user.click(await screen.findByText('Receive repayment'));
  await user.click(screen.getByRole('combobox'));
  await user.click(await screen.findByText('Wallet · CNY'));
  await user.type(screen.getByRole('spinbutton'), '12.34');
  await user.click(screen.getByRole('button', { name: 'Record repayment' }));
  await waitFor(() => expect(post).toHaveBeenCalledWith('/lending',
    expect.objectContaining({ account_id: 8, loan_id: 7, amount_minor: 1234 })));
});
