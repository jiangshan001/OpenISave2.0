import { describe, expect, it, vi } from 'vitest';

import { makeAccount } from '@/test/fixtures';
import { renderWithProviders, screen, setupUser } from '@/test/utils';
import { AccountCard } from './AccountCard';

const { navigate, archive } = vi.hoisted(() => ({ navigate: vi.fn(), archive: vi.fn() }));

vi.mock('react-router-dom', async (original) => ({
  ...(await original<typeof import('react-router-dom')>()),
  useNavigate: () => navigate,
}));
vi.mock('@/hooks/useLedger', () => ({
  useArchiveAccount: () => ({ isPending: false, mutate: archive }),
}));

describe('account cards', () => {
  it.each([
    ['招商银行', 'cmb'],
    ['HSBC', 'hsbc'],
    ['中国银行', 'boc'],
    ['Monzo', 'monzo'],
    ['微信支付', 'wechat-pay'],
    ['支付宝', 'alipay'],
  ])('shows the landscape card artwork for %s', (institution, image) => {
    const account = makeAccount({ name: institution, institution });
    const { container } = renderWithProviders(<AccountCard account={account} onEdit={() => {}} />);

    const artwork = container.querySelector('.oi-account-artwork');
    expect(artwork).toHaveAttribute('src', expect.stringContaining(`/account-cards/${image}.png`));
    expect(artwork).toHaveAttribute('alt', '');
    expect(container.querySelector('.oi-card-chip')).not.toBeInTheDocument();
    expect(screen.getByText(/100,000\.00/)).toBeInTheDocument();
  });

  it('keeps the account information and actions available on the new card', async () => {
    const user = setupUser();
    const account = makeAccount({ id: 12, account_type: 'bank' });
    const onEdit = vi.fn();
    renderWithProviders(<AccountCard account={account} purposeLabel="Emergency fund" onEdit={onEdit} />);

    expect(screen.getByText('招商银行')).toBeInTheDocument();
    expect(screen.getByText('Emergency fund')).toBeInTheDocument();
    expect(screen.getByText(/100,000\.00/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /details/i }));
    await user.click(screen.getByRole('button', { name: /edit/i }));
    await user.click(screen.getByRole('button', { name: /archive/i }));
    expect(navigate).toHaveBeenCalledWith('/accounts/12');
    expect(onEdit).toHaveBeenCalledWith(account);
    expect(archive).toHaveBeenCalledWith({ id: 12, archived: true });
  });

  it('shows archived and excluded states and restores archived accounts', async () => {
    const user = setupUser();
    const account = makeAccount({ id: 13, is_archived: true, include_in_net_worth: false });
    renderWithProviders(<AccountCard account={account} onEdit={() => {}} />);

    expect(screen.getByText('Archived')).toBeInTheDocument();
    expect(screen.getByText('Off net worth')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /restore/i }));
    expect(archive).toHaveBeenCalledWith({ id: 13, archived: false });
  });

  it('does not imply a physical chip for wallets or housing funds', () => {
    const wallet = makeAccount({ name: 'WeChat', institution: null, account_type: 'ewallet' });
    const { container, rerender } = renderWithProviders(<AccountCard account={wallet} onEdit={() => {}} />);
    expect(container.querySelector('.oi-card-chip')).not.toBeInTheDocument();

    rerender(<AccountCard account={makeAccount({ name: '住房公积金', institution: null, account_type: 'bank' })} onEdit={() => {}} />);
    expect(container.querySelector('.oi-card-chip')).not.toBeInTheDocument();

    rerender(<AccountCard account={makeAccount({ name: 'Example Bank', institution: null, account_type: 'bank' })} onEdit={() => {}} />);
    expect(container.querySelector('.oi-account-artwork')).not.toBeInTheDocument();
    expect(container.querySelector('.oi-card-chip')).toBeInTheDocument();
  });
});
