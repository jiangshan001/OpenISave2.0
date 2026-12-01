from datetime import date

from tests.conftest import category_id, make_account, seed_rate
from tests.test_api_end_to_end import build_client


def test_cumulative_cash_flow_includes_history_and_respects_ledger_rules(
    accounts, ledger, reports, session
):
    bank = make_account(accounts, "Test bank", "CNY", "50000.00")
    other = make_account(accounts, "Test savings", "CNY", "2000.00")
    foreign = make_account(accounts, "Test foreign", "GBP", "1000.00")
    salary = category_id(session, "Salary", "income")
    food = category_id(session, "Groceries")

    def record(kind, account, amount, on, category):
        return ledger.create_transaction({
            "type": kind,
            "account_id": account.id,
            "amount_minor": amount,
            "transaction_date": on,
            "description": "Synthetic test",
            "category_id": category,
        })

    # Report's visible window starts January 2025; earlier cash flow matters.
    record("expense", bank, 20000, date(2024, 1, 1), food)
    record("income", bank, 100000, date(2024, 12, 31), salary)
    record("expense", bank, 90000, date(2025, 1, 1), food)
    foreign_income = record("income", foreign, 2000, date(2025, 3, 1), salary)
    assert foreign_income.base_amount_minor == 19300
    seed_rate(session, "GBP", "12.0000", date.today())
    ledger.create_transfer({
        "from_account_id": bank.id,
        "to_account_id": other.id,
        "amount_minor": 50000,
        "transaction_date": date(2025, 4, 1),
    })
    voided = record("income", bank, 100000, date(2025, 5, 1), salary)
    ledger.void(voided.id)
    record("income", bank, 10000, date(2025, 12, 31), salary)
    record("income", bank, 99900, date(2026, 1, 1), salary)

    report = reports.monthly(2025, 12)
    points = {point["month"]: point for point in report["cash_flow_series"]}
    assert len(points) == 12
    assert points["2025-01"] == {
        "month": "2025-01", "income_minor": 0, "expense_minor": 90000,
        "net_minor": -90000, "cumulative_minor": -10000,
    }
    assert points["2025-02"]["cumulative_minor"] == -10000  # Empty month.
    assert points["2025-03"]["cumulative_minor"] == 9300  # Frozen GBP rate.
    assert points["2025-04"]["cumulative_minor"] == 9300  # Transfer excluded.
    assert points["2025-05"]["cumulative_minor"] == 9300  # Voided income excluded.
    assert points["2025-12"]["cumulative_minor"] == 19300  # Future income excluded.

    # A historical report ends at the selected month and returns the same values.
    response = build_client(session).get("/api/v1/reports/monthly/2025/2")
    assert response.status_code == 200
    earlier = response.json()["cash_flow_series"]
    assert earlier[-1]["month"] == "2025-02"
    assert earlier[-1]["cumulative_minor"] == -10000


def test_cumulative_cash_flow_is_zero_without_transactions(reports):
    points = reports.monthly(2025, 12)["cash_flow_series"]
    assert len(points) == 12
    assert all(point["cumulative_minor"] == 0 for point in points)
