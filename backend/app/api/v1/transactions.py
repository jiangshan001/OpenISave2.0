from __future__ import annotations

from datetime import date

from fastapi import APIRouter, Query
from pydantic import BaseModel, Field
from sqlalchemy import case, func, select, update

from app.models.transaction import Transaction
from app.core.exceptions import ValidationError

from app.api.deps import LedgerDep, TransactionEntryDep
from app.core.enums import CategoryKind, TransactionType
from app.schemas.common import Page
from app.schemas.transaction import (
    BudgetAllocationUpdate,
    TransactionCreate,
    TransactionRead,
    TransactionUpdate,
    TransferCreate,
)

router = APIRouter(tags=["transactions"])


class EventStatus(BaseModel):
    event_name: str = Field(min_length=1, max_length=100)
    reimbursed: bool


class EventAssignment(BaseModel):
    transaction_ids: list[int] = Field(min_length=1, max_length=500)
    event_name: str | None = Field(max_length=100)


@router.put("/expense-events/transactions")
def assign_event(payload: EventAssignment, ledger: LedgerDep) -> dict:
    ids = set(payload.transaction_ids)
    name = payload.event_name.strip() if payload.event_name is not None else None
    if name == "":
        raise ValidationError("Enter an event name.")
    result = ledger.session.execute(update(Transaction).where(
        Transaction.id.in_(ids), Transaction.is_voided.is_(False),
        Transaction.type.in_(["expense", "transfer"]),
    ).values(event_name=name))
    if result.rowcount != len(ids):
        ledger.session.rollback()
        raise ValidationError("Selection changed. Select active expenses or transfers and try again.")
    ledger.session.commit()
    return {"count": len(ids)}


@router.get("/expense-events")
def expense_events(ledger: LedgerDep) -> list[dict]:
    tx = Transaction
    rows = ledger.session.execute(select(
        tx.event_name, func.count(case((tx.type == "expense", tx.id))),
        func.sum(case((tx.type == "expense", tx.base_amount_minor), else_=0)),
        func.sum(case((tx.reimbursed, tx.base_amount_minor), else_=0)),
    ).where(tx.type.in_(["expense", "transfer"]), tx.is_voided.is_(False), tx.event_name.is_not(None))
      .group_by(tx.event_name).order_by(func.max(tx.transaction_date).desc()))
    return [dict(name=name, count=count, total=total, reimbursed=paid)
            for name, count, total, paid in rows]


@router.put("/expense-events/status")
def event_status(payload: EventStatus, ledger: LedgerDep) -> dict:
    result = ledger.session.execute(update(Transaction).where(
        Transaction.type == "expense", Transaction.is_voided.is_(False),
        Transaction.event_name == payload.event_name,
    ).values(reimbursed=payload.reimbursed))
    ledger.session.commit()
    return {"count": result.rowcount}


class LendingEntry(BaseModel):
    account_id: int
    amount_minor: int = Field(gt=0)
    transaction_date: date
    name: str = Field(default="", max_length=90)
    loan_id: int | None = None


@router.get("/lending")
def lending(ledger: LedgerDep) -> list[dict]:
    loans = ledger.session.scalars(select(Transaction).where(
        Transaction.external_source == "lent", Transaction.is_voided.is_(False)
    ).order_by(Transaction.transaction_date.desc()))
    balances = {item.account.id: item for item in ledger.accounts.balances(include_archived=True)}
    return [dict(id=t.id, name=t.description, account_id=t.to_account_id,
                 date=t.transaction_date, currency=t.currency, original=t.amount_minor,
                 outstanding=balances[t.to_account_id].balance_minor) for t in loans]


@router.post("/lending", response_model=TransactionRead)
def record_lending(payload: LendingEntry, ledger: LedgerDep) -> TransactionRead:
    cash = ledger.accounts.get_active(payload.account_id)
    if cash.account_type not in {"bank", "cash", "ewallet", "savings"}:
        raise ValidationError("Choose a bank, savings, wallet or cash account.")
    if payload.loan_id is None:
        name = payload.name.strip()
        if not name:
            raise ValidationError("Enter a borrower or loan name.")
        label = f"Due from {name} · {payload.transaction_date}"
        account_name = label
        number = 1
        while ledger.accounts.repo.get_by_name(account_name):
            number += 1
            account_name = f"{label} ({number})"
        receivable = ledger.accounts.create({
            "name": account_name,
            "currency": cash.currency, "account_type": "other_asset",
        }, commit=False)
        source, destination, description = cash, receivable, name
    else:
        loan = ledger.get(payload.loan_id)
        if loan.is_voided or loan.external_source != "lent":
            raise ValidationError("Choose an active loan.")
        receivable = ledger.accounts.get_active(loan.to_account_id)
        if payload.transaction_date < loan.transaction_date or cash.currency != receivable.currency:
            raise ValidationError("Check repayment date and currency.")
        if payload.amount_minor > ledger.accounts.balance_minor(receivable):
            raise ValidationError("Repayment exceeds the outstanding principal.")
        source, destination = receivable, cash
        description = f"Repaid by {loan.description}"
    return TransactionRead.model_validate(ledger.create_transfer({
        "from_account_id": source.id, "to_account_id": destination.id,
        "transaction_date": payload.transaction_date, "amount_minor": payload.amount_minor,
        "description": description, "external_source": "lent" if payload.loan_id is None else "collected",
    }))


@router.get("/transactions/entry-options")
def transaction_entry_options(service: TransactionEntryDep, type: CategoryKind) -> dict:
    return service.options(type)


@router.get("/transactions", response_model=Page[TransactionRead])
def list_transactions(
    ledger: LedgerDep,
    account_id: int | None = None,
    type: TransactionType | None = None,
    category_id: int | None = None,
    currency: str | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
    event_name: str | None = None,
    search: str | None = None,
    include_voided: bool = False,
    limit: int = Query(default=50, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
) -> Page[TransactionRead]:
    filters = {
        "account_id": account_id,
        "transaction_type": type.value if type else None,
        "category_id": category_id,
        "currency": currency.upper() if currency else None,
        "date_from": date_from,
        "date_to": date_to,
        "event_name": event_name,
        "search": search,
        "include_voided": include_voided,
    }
    rows = ledger.list(limit=limit, offset=offset, **filters)
    return Page[TransactionRead](
        items=[TransactionRead.model_validate(row) for row in rows],
        total=ledger.count(**filters),
        limit=limit,
        offset=offset,
    )


@router.post("/transactions", response_model=TransactionRead, status_code=201)
def create_transaction(payload: TransactionCreate, ledger: LedgerDep) -> TransactionRead:
    transaction = ledger.create_transaction(payload.model_dump())
    return TransactionRead.model_validate(transaction)


@router.get("/transactions/{transaction_id}", response_model=TransactionRead)
def get_transaction(transaction_id: int, ledger: LedgerDep) -> TransactionRead:
    return TransactionRead.model_validate(ledger.get(transaction_id))


@router.patch("/transactions/{transaction_id}", response_model=TransactionRead)
def update_transaction(
    transaction_id: int, payload: TransactionUpdate, ledger: LedgerDep
) -> TransactionRead:
    updated = ledger.update_transaction(transaction_id, payload.model_dump(exclude_unset=True))
    return TransactionRead.model_validate(updated)


@router.put("/transactions/{transaction_id}/budget-allocation", response_model=TransactionRead)
def set_budget_allocation(
    transaction_id: int, payload: BudgetAllocationUpdate, ledger: LedgerDep
) -> TransactionRead:
    return TransactionRead.model_validate(
        ledger.set_budget_allocation(transaction_id, payload.months, payload.start_month)
    )


@router.post("/transactions/{transaction_id}/void", response_model=TransactionRead)
def void_transaction(transaction_id: int, ledger: LedgerDep) -> TransactionRead:
    return TransactionRead.model_validate(ledger.void(transaction_id))


@router.delete("/transactions/{transaction_id}", response_model=TransactionRead)
def delete_transaction(transaction_id: int, ledger: LedgerDep) -> TransactionRead:
    """Deletion is a void: financial history is preserved for auditability."""
    return TransactionRead.model_validate(ledger.void(transaction_id))


@router.post("/transfers", response_model=TransactionRead, status_code=201)
def create_transfer(payload: TransferCreate, ledger: LedgerDep) -> TransactionRead:
    transfer = ledger.create_transfer(payload.model_dump())
    return TransactionRead.model_validate(transfer)
