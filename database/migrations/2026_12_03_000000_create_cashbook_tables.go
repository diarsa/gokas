package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createCashbookTables(ctx context.Context) error {
	err := schema.Create(ctx, "accounts", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.String("description").Nullable()
		table.BigInteger("opening_balance").Default(0)
		table.Timestamps()
	})
	if err != nil {
		return err
	}

	err = schema.Create(ctx, "categories", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.Enum("type", "in", "out")
		table.Timestamps()
	})
	if err != nil {
		return err
	}

	return schema.Create(ctx, "transactions", func(table *schema.Blueprint) {
		table.ID()
		table.Enum("type", "in", "out", "transfer")
		table.ForeignID("account_id").Constrained().RestrictOnDelete()
		table.ForeignID("to_account_id").Nullable().References("accounts").RestrictOnDelete()
		table.ForeignID("category_id").Nullable().Constrained().NullOnDelete()
		table.BigInteger("amount")
		table.Date("transacted_on")
		table.String("description").Nullable()
		table.Timestamps()

		table.Index("transacted_on")
	})
}
