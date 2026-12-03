package models

import (
	"context"
	"time"

	"go.laravel.com/db"
)

type CategoryType string

const (
	CategoryIncome  CategoryType = "in"
	CategoryExpense CategoryType = "out"
)

type Category struct {
	ID        int64        `json:"id"`
	Name      string       `json:"name"`
	Type      CategoryType `json:"type"`
	CreatedAt time.Time    `json:"created_at"`
	UpdatedAt time.Time    `json:"updated_at"`
}

func (c Category) HasTransactions(ctx context.Context) (bool, error) {
	return db.Table("transactions").Where("category_id", "=", c.ID).Exists(ctx)
}
