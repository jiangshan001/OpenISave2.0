import { expect, it, vi } from 'vitest';
import { api } from '@/api/client';
import { renderWithProviders, screen, setupUser, waitFor } from '@/test/utils';
import { BulkEvent } from './BulkEvent';

it('applies a new event to all selected IDs with a single request', async () => {
  const user = setupUser();
  vi.spyOn(api, 'get').mockResolvedValue([]);
  const put = vi.spyOn(api, 'put').mockResolvedValue({ count: 2 });
  const done = vi.fn();
  renderWithProviders(<BulkEvent ids={[1, 87]} clear={vi.fn()} onDone={done} />);
  await user.click(screen.getByText('Add to event'));
  await user.type(screen.getByRole('combobox'), ' 上海出差 ');
  await user.click(screen.getByRole('button', { name: 'Apply' }));
  await waitFor(() => expect(done).toHaveBeenCalledTimes(1));
  expect(put).toHaveBeenCalledWith('/expense-events/transactions', {
    transaction_ids: [1, 87], event_name: '上海出差',
  });
});
