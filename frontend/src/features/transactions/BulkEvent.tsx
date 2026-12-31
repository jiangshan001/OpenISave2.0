import { useMutation } from '@tanstack/react-query';
import { App, AutoComplete, Button, Modal, Popconfirm, Space } from 'antd';
import { useState } from 'react';
import { api, errorMessage } from '@/api/client';
import { useLedgerInvalidation } from '@/hooks/useLedger';
import { useExpenseEvents } from './ExpenseEvents';

export function BulkEvent({ ids, clear, onDone }: {
  ids: number[];
  clear: () => void;
  onDone: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const events = useExpenseEvents(open);
  const invalidate = useLedgerInvalidation();
  const { message } = App.useApp();
  const save = useMutation({
    mutationFn: (event: string | null) => api.put<{ count: number }>('/expense-events/transactions', {
      transaction_ids: ids, event_name: event,
    }),
    onSuccess: result => {
      invalidate();
      message.success(result.count + ' transactions updated.');
      setOpen(false);
      onDone();
    },
    onError: error => message.error(errorMessage(error)),
  });
  if (!ids.length) return null;
  const tooMany = ids.length > 500;
  return <Space wrap style={{ margin: '0 20px 16px' }}>
    <strong>{ids.length} selected</strong>
    <Button type="primary" disabled={tooMany || save.isPending}
      onClick={() => { setName(''); setOpen(true); }}>Add to event</Button>
    <Popconfirm title={'Remove ' + ids.length + ' transactions from their events?'}
      description="Categories and reimbursement status stay unchanged."
      onConfirm={() => save.mutate(null)}>
      <Button disabled={tooMany || save.isPending}>Remove from event</Button>
    </Popconfirm>
    <Button type="text" onClick={clear} disabled={save.isPending}>Clear selection</Button>
    {tooMany && <span role="alert">Choose up to 500 transactions at a time.</span>}
    <Modal open={open} title={'Add to event · ' + ids.length + ' selected'}
      okText="Apply" confirmLoading={save.isPending}
      okButtonProps={{ disabled: !name.trim() || name.trim().length > 100 }}
      onOk={() => save.mutate(name.trim())} onCancel={() => setOpen(false)}>
      <AutoComplete style={{ width: '100%' }} value={name} onChange={setName}
        placeholder="Choose an event or type a new name" aria-label="Event name"
        options={events.data?.map(item => ({ value: item.name }))}
        filterOption={(input, option) => String(option?.value).toLowerCase().includes(input.toLowerCase())} />
      {name.trim().length > 100 && <p role="alert">Use up to 100 characters.</p>}
      <p className="oi-muted">This replaces any existing event across the selected pages.
        Transfers stay visible in the event but do not count as spending.
        Categories and reimbursement status stay unchanged.</p>
    </Modal>
  </Space>;
}
