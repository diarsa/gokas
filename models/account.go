package models

import (
	"context"
	"time"

	"go.laravel.com/db"
)

type Account struct {
	ID             int64     `json:"id"`
	Name           string    `json:"name"`
	Description    *string   `json:"description"`
	OpeningBalance int64     `json:"opening_balance"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type AccountBalance struct {
	ID             int64   `json:"id"`
	Name           string  `json:"name"`
	Description    *string `json:"description"`
	OpeningBalance int64   `json:"opening_balance"`
	Balance        int64   `json:"balance"`
}

func AccountBalances(ctx context.Context) ([]AccountBalance, error) {
	return db.Select[AccountBalance](ctx, `
		select a.id, a.name, a.description, a.opening_balance,
			a.opening_balance
			+ coalesce((select sum(t.amount) from transactions t where t.account_id = a.id and t.type = 'in'), 0)
			- coalesce((select sum(t.amount) from transactions t where t.account_id = a.id and t.type in ('out', 'transfer')), 0)
			+ coalesce((select sum(t.amount) from transactions t where t.to_account_id = a.id and t.type = 'transfer'), 0)
			as balance
		from accounts a
		order by a.name, a.id`)
}

func (a Account) HasTransactions(ctx context.Context) (bool, error) {
	return db.Table("transactions").
		Where("account_id", "=", a.ID).
		OrWhere("to_account_id", "=", a.ID).
		Exists(ctx)
}
