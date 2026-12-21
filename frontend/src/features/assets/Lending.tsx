import { useMutation, useQuery } from '@tanstack/react-query';
import { App, Button, Card, DatePicker, Form, Input, Modal, Select, Space, Table, Tag } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useState } from 'react';
import { api, errorMessage } from '@/api/client';
import { StateBoundary } from '@/components/common/StateBoundary';
import { MoneyInput } from '@/components/forms/MoneyInput';
import { useAccounts, useLedgerInvalidation, useTransactions } from '@/hooks/useLedger';
import type { CurrencyCode, Transaction } from '@/types';
import { formatMoney, toMinor } from '@/utils/money';
import { formatDate, toApiDate } from '@/utils/dates';

interface Loan {
  id: number;
  name: string;
  date: string;
  currency: CurrencyCode;
  account_id: number;
  original: number;
  outstanding: number;
}

interface Entry {
  account_id: number;
  name?: string;
  amount: number;
  date: Dayjs;
}

function History({ loan }: { loan: Loan }) {
  const [page, setPage] = useState(1);
  const history = useTransactions({ account_id: loan.account_id, limit: 10, offset: (page - 1) * 10 });
  const accounts = useAccounts(true);
  return <Table<Transaction> rowKey="id" size="small" dataSource={history.data?.items}
    loading={history.isLoading} pagination={{ current: page, pageSize: 10, total: history.data?.total,
      onChange: setPage, showSizeChanger: false, hideOnSinglePage: true }}
    columns={[
      { title: 'Date', render: (_, row) => formatDate(row.transaction_date) },
      { title: 'Movement', render: (_, row) => row.external_source === 'lent' ? 'Lent' : row.description },
      { title: 'Account', render: (_, row) => accounts.data?.find(a => a.id ===
        (row.from_account_id === loan.account_id ? row.to_account_id : row.from_account_id))?.name },
      { title: 'Amount', render: (_, row) => formatMoney(row.amount_minor, row.currency) },
    ]} />;
}

export function Lending() {
  const loans = useQuery({ queryKey: ['liabilities', 'lent'], queryFn: () => api.get<Loan[]>('/lending') });
  const accounts = useAccounts();
  const [entry, setEntry] = useState<Loan | 'new' | null>(null);
  const loan = entry === 'new' ? null : entry;
  const [form] = Form.useForm<Entry>();
  const accountId = Form.useWatch('account_id', form);
  const choices = accounts.data?.filter(a => a.is_active && !a.is_archived &&
    ['bank', 'cash', 'savings', 'ewallet'].includes(a.account_type) && (!loan || a.currency === loan.currency));
  const currency = loan?.currency ?? choices?.find(a => a.id === accountId)?.currency ?? 'CNY';
  const invalidate = useLedgerInvalidation();
  const { message } = App.useApp();
  const save = useMutation({
    mutationFn: (values: Entry) => api.post('/lending', {
      account_id: values.account_id, name: values.name, loan_id: loan?.id,
      amount_minor: toMinor(values.amount, currency), transaction_date: toApiDate(values.date),
    }),
    onSuccess: () => {
      invalidate();
      setEntry(null);
      message.success('Transfer recorded.');
    },
    onError: error => message.error(errorMessage(error)),
  });

  return <Card variant="borderless" title="Money lent"
    extra={<Button type="primary" onClick={() => setEntry('new')}>Lend money</Button>}>
    <p className="oi-muted">Each loan creates an asset account. Principal transfers do not count as income or spending.
      Expand a row to see its history.</p>
    <StateBoundary isLoading={loans.isLoading} error={loans.error} onRetry={() => void loans.refetch()}>
      <Table<Loan> rowKey="id" dataSource={loans.data} expandable={{ expandedRowRender: item => <History loan={item} /> }}
        locale={{ emptyText: 'No money lent yet' }} columns={[
          { title: 'Borrower / loan', dataIndex: 'name' },
          { title: 'Lent on', render: (_, item) => formatDate(item.date) },
          { title: 'Principal', render: (_, item) => formatMoney(item.original, item.currency) },
          { title: 'Outstanding', render: (_, item) => formatMoney(item.outstanding, item.currency) },
          { title: '', render: (_, item) => item.outstanding > 0 ?
            <Button onClick={() => setEntry(item)}>Receive repayment</Button> : <Tag color="green">Settled</Tag> },
        ]} />
    </StateBoundary>
    <Modal open={!!entry} title={loan ? 'Receive repayment from ' + loan.name : 'Lend money'}
      destroyOnHidden onCancel={() => setEntry(null)} onOk={() => form.submit()}
      confirmLoading={save.isPending} okText={loan ? 'Record repayment' : 'Record loan'}>
      <Form form={form} layout="vertical" preserve={false} initialValues={{ date: dayjs() }}
        onFinish={values => save.mutate(values)}>
        {loan ? <p>Outstanding: {formatMoney(loan.outstanding, currency)}</p> :
          <Form.Item name="name" label="Borrower / loan name" rules={[{ required: true, whitespace: true }]}>
            <Input maxLength={90} />
          </Form.Item>}
        <Form.Item name="account_id" label={loan ? 'Receive into' : 'Lend from'} rules={[{ required: true }]}>
          <Select options={choices?.map(a => ({ value: a.id, label: a.name + ' · ' + a.currency }))} />
        </Form.Item>
        <Space align="start">
          <Form.Item name="amount" label={'Amount (' + currency + ')'} rules={[{ required: true, type: 'number', min: 0.01 }]}>
            <MoneyInput currency={currency} />
          </Form.Item>
          <Form.Item name="date" label="Date" rules={[{ required: true }]}>
            <DatePicker minDate={loan ? dayjs(loan.date) : undefined} />
          </Form.Item>
        </Space>
      </Form>
    </Modal>
  </Card>;
}
