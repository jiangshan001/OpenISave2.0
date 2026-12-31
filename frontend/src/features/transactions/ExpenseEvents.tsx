import { useMutation, useQuery } from '@tanstack/react-query';
import { App, Button, Popconfirm, Select, Space } from 'antd';
import { api, errorMessage } from '@/api/client';
import { useLedgerInvalidation } from '@/hooks/useLedger';
import { formatMoney } from '@/utils/money';

interface ExpenseEvent {
  name: string;
  count: number;
  total: number;
  reimbursed: number;
}

export function useExpenseEvents(enabled = true) {
  return useQuery({
    queryKey: ['transactions', 'events'],
    queryFn: () => api.get<ExpenseEvent[]>('/expense-events'),
    enabled,
  });
}

export function ExpenseEvents({ value, onChange }: {
  value?: string;
  onChange: (name?: string) => void;
}) {
  const events = useExpenseEvents();
  const selected = events.data?.find(item => item.name === value);
  const invalidate = useLedgerInvalidation();
  const { message } = App.useApp();
  const status = useMutation({
    mutationFn: (reimbursed: boolean) =>
      api.put('/expense-events/status', { event_name: value, reimbursed }),
    onSuccess: () => {
      invalidate();
      message.success('Event updated.');
    },
    onError: error => message.error(errorMessage(error)),
  });
  const paid = selected && selected.total === selected.reimbursed;
  return <Space wrap style={{ margin: '16px 20px 0' }}>
    <Select allowClear showSearch aria-label="Expense event" placeholder="All expense events"
      style={{ width: 220 }} value={value} onChange={onChange}
      options={events.data?.map(event => ({ value: event.name, label: event.name }))} />
    {selected ? <>
      <span>All dates · {selected.count} expenses · {formatMoney(selected.total, 'CNY')} total
        {' · '}{formatMoney(selected.reimbursed, 'CNY')} reimbursed</span>
      {selected.count > 0 && <Popconfirm title={paid ? 'Restore all expenses to daily spending?' : 'Mark the entire event reimbursed?'}
        description="Applies to all dates and categories. Account balances stay unchanged."
        onConfirm={() => status.mutate(!paid)}>
        <Button loading={status.isPending}>{paid ? 'Undo reimbursement' : 'Mark all reimbursed'}</Button>
      </Popconfirm>}
    </> : <span className="oi-muted">{events.isError ? 'Could not load events.' :
      'Select expenses or transfers below to group them into an event.'}</span>}
  </Space>;
}
