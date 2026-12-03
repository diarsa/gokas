package models

import (
	"time"

	"go.laravel.com/date"
)

type TransactionType string

const (
	Income   TransactionType = "in"
	Expense  TransactionType = "out"
	Transfer TransactionType = "transfer"
)

type Transaction struct {
	ID           int64           `json:"id"`
	Type         TransactionType `json:"type"`
	AccountID    int64           `json:"account_id"`
	ToAccountID  *int64          `json:"to_account_id"`
	CategoryID   *int64          `json:"category_id"`
	Amount       int64           `json:"amount"`
	TransactedOn date.Date       `json:"transacted_on"`
	Description  *string         `json:"description"`
	CreatedAt    time.Time       `json:"created_at"`
	UpdatedAt    time.Time       `json:"updated_at"`

	Account   *Account  `json:"account,omitzero" model:"belongs_to"`
	ToAccount *Account  `json:"to_account,omitzero" model:"belongs_to,foreign_key=to_account_id"`
	Category  *Category `json:"category,omitzero" model:"belongs_to"`
}
