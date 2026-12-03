package feature_test

import (
	"context"
	"net/url"
	"strconv"
	"testing"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/models"
	"app/tests"
)

func TestTheDashboardRenders(t *testing.T) {
	client := tests.New(t)

	client.Get("/").AssertOK().AssertInertia("Dashboard")
}

func TestAccountsCanBeCreatedAndUpdated(t *testing.T) {
	client := tests.New(t)

	client.Post("/accounts", url.Values{"name": {"Kas Kecil"}, "opening_balance": {"100000"}}).
		AssertRedirect("/accounts")
	client.AssertDatabaseHas("accounts", db.Values{"name": "Kas Kecil", "opening_balance": 100000})

	account, err := model.Query[models.Account]().WhereEq("name", "Kas Kecil").First(client.Context())
	if err != nil {
		t.Fatal(err)
	}

	client.Put("/accounts/"+strconv.FormatInt(account.ID, 10), url.Values{"name": {"Kas Toko"}, "opening_balance": {"0"}}).
		AssertRedirect("/accounts")
	client.AssertDatabaseHas("accounts", db.Values{"id": account.ID, "name": "Kas Toko"})
}

func TestBalancesFollowIncomeExpenseAndTransfers(t *testing.T) {
	client := tests.New(t)
	tunai, bank := seedAccounts(t, client)
	id := func(a models.Account) string { return strconv.FormatInt(a.ID, 10) }

	client.Post("/transactions", url.Values{"type": {"in"}, "account_id": {id(tunai)}, "amount": {"50000"}, "transacted_on": {"2026-12-01"}}).
		AssertRedirect("/transactions")
	client.Post("/transactions", url.Values{"type": {"out"}, "account_id": {id(tunai)}, "amount": {"20000"}, "transacted_on": {"2026-12-02"}}).
		AssertRedirect("/transactions")
	client.Post("/transactions", url.Values{"type": {"transfer"}, "account_id": {id(bank)}, "to_account_id": {id(tunai)}, "amount": {"300000"}, "transacted_on": {"2026-12-02"}}).
		AssertRedirect("/transactions")

	assertBalances(t, client, map[string]int64{"Kas Tunai": 100_000 + 50_000 - 20_000 + 300_000, "Bank": 1_000_000 - 300_000})
}

func TestTransactionsCanBeEditedAndDeleted(t *testing.T) {
	client := tests.New(t)
	tunai, _ := seedAccounts(t, client)

	transaction := models.Transaction{Type: models.Expense, AccountID: tunai.ID, Amount: 10_000, TransactedOn: date.Today(client.Context())}
	if err := model.Create(client.Context(), &transaction); err != nil {
		t.Fatal(err)
	}
	path := "/transactions/" + strconv.FormatInt(transaction.ID, 10)

	client.Put(path, url.Values{"type": {"in"}, "account_id": {strconv.FormatInt(tunai.ID, 10)}, "amount": {"25000"}, "transacted_on": {"2026-12-03"}}).
		AssertRedirect("/transactions")
	client.AssertDatabaseHas("transactions", db.Values{"id": transaction.ID, "type": "in", "amount": 25000})

	client.Delete(path).AssertRedirect("/transactions")
	client.AssertDatabaseMissing("transactions", db.Values{"id": transaction.ID})
}

func TestTransfersRequireADifferentTargetAccount(t *testing.T) {
	client := tests.New(t)
	tunai, _ := seedAccounts(t, client)
	id := strconv.FormatInt(tunai.ID, 10)

	client.Post("/transactions", url.Values{"type": {"transfer"}, "account_id": {id}, "to_account_id": {id}, "amount": {"1000"}, "transacted_on": {"2026-12-03"}}).
		AssertInvalid("to_account_id")
	client.Post("/transactions", url.Values{"type": {"transfer"}, "account_id": {id}, "amount": {"1000"}, "transacted_on": {"2026-12-03"}}).
		AssertInvalid("to_account_id")
}

func TestAccountsWithTransactionsCannotBeDeleted(t *testing.T) {
	client := tests.New(t)
	tunai, _ := seedAccounts(t, client)

	transaction := models.Transaction{Type: models.Income, AccountID: tunai.ID, Amount: 1, TransactedOn: date.Today(client.Context())}
	if err := model.Create(client.Context(), &transaction); err != nil {
		t.Fatal(err)
	}

	client.Delete("/accounts/" + strconv.FormatInt(tunai.ID, 10)).AssertRedirect("/accounts")
	client.AssertDatabaseHas("accounts", db.Values{"id": tunai.ID})
}

func seedAccounts(t *testing.T, client interface{ Context() context.Context }) (models.Account, models.Account) {
	t.Helper()

	tunai := models.Account{Name: "Kas Tunai", OpeningBalance: 100_000}
	bank := models.Account{Name: "Bank", OpeningBalance: 1_000_000}
	for _, a := range []*models.Account{&tunai, &bank} {
		if err := model.Create(client.Context(), a); err != nil {
			t.Fatal(err)
		}
	}

	return tunai, bank
}

func assertBalances(t *testing.T, client interface{ Context() context.Context }, want map[string]int64) {
	t.Helper()

	balances, err := models.AccountBalances(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	for _, b := range balances {
		if b.Balance != want[b.Name] {
			t.Errorf("saldo %s = %d, seharusnya %d", b.Name, b.Balance, want[b.Name])
		}
	}
}
