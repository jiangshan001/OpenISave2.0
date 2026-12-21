from datetime import date

import pytest

from app.api.v1.transactions import (
    EventStatus, LendingEntry, event_status, expense_events, lending, record_lending,
)
from app.core.exceptions import ValidationError
from tests.conftest import make_account


def test_lend_collect_void(accounts, ledger):
    bank = make_account(accounts, "Bank", "CNY", "100")
    today = date.today()
    data = dict(account_id=bank.id, amount_minor=6000, transaction_date=today)
    loan = record_lending(LendingEntry(**data, name="Sam"), ledger)
    assert accounts.balance_minor(bank) == 4000
    assert lending(ledger)[0]["outstanding"] == 6000
    data.update(loan_id=loan.id, amount_minor=3500)
    payment = record_lending(LendingEntry(**data), ledger)
    assert accounts.balance_minor(bank) == 7500
    assert lending(ledger)[0]["outstanding"] == 2500
    with pytest.raises(ValidationError):
        record_lending(LendingEntry(**data), ledger)
    with pytest.raises(ValidationError):
        ledger.void(loan.id)
    assert ledger.repo.period_totals(today, today) == {"expense": 0, "income": 0}
    ledger.void(payment.id)
    ledger.void(loan.id)
    assert not lending(ledger)
    assert accounts.balance_minor(bank) == 10000


def test_event_status(accounts, ledger):
    bank = make_account(accounts, "Bank", "CNY", "100")
    today = date.today()
    data = dict(account_id=bank.id, transaction_date=today, type="expense", amount_minor=1000)
    tx = ledger.create_transaction(data)
    ledger.update_transaction(tx.id, {"event_name": " Trip "})
    ledger.create_transaction(dict(data, event_name="Trip", reimbursed=True))
    ledger.create_transaction(data)
    assert expense_events(ledger) == [dict(name="Trip", count=2, total=2000, reimbursed=1000)]
    assert ledger.repo.period_totals(today, today)["expense"] == 2000
    event_status(EventStatus(event_name="Trip", reimbursed=True), ledger)
    assert ledger.repo.period_totals(today, today)["expense"] == 1000
    assert ledger.repo.daily_totals(today, today)[0][2:] == (1000, 1)
    from app.services.budget_service import BudgetService
    assert sum(BudgetService(ledger.session).allocated_expenses(today.year, today.month).values()) == 1000
    assert ledger.count(event_name="Trip") == 2
    assert accounts.balance_minor(bank) == 7000
    event_status(EventStatus(event_name="Trip", reimbursed=False), ledger)
    assert ledger.repo.period_totals(today, today)["expense"] == 3000


def test_lending_and_event_api(session, accounts):
    from tests.test_api_end_to_end import build_client

    client = build_client(session)
    bank = make_account(accounts, "Bank", "CNY", "500")
    data = dict(account_id=bank.id, amount_minor=12000, transaction_date=date.today().isoformat())
    loan = client.post("/api/v1/lending", json=dict(data, name="小李")).json()
    assert client.get("/api/v1/lending").json()[0]["outstanding"] == 12000
    assert client.post("/api/v1/lending", json=dict(data, loan_id=loan["id"])).is_success
    assert client.get("/api/v1/lending").json()[0]["outstanding"] == 0
    event = dict(event_name="上海出差")
    tx = client.post("/api/v1/transactions", json=dict(data, type="expense", **event)).json()
    assert tx["event_name"] == event["event_name"]
    assert client.put("/api/v1/expense-events/status", json=dict(event, reimbursed=True)).json() == {"count": 1}
    assert client.get("/api/v1/expense-events").json()[0]["reimbursed"] == 12000
    rows = client.get("/api/v1/transactions", params=event).json()
    assert rows["total"] == 1 and rows["items"][0]["reimbursed"]
