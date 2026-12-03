package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addTransactionIndexes(ctx context.Context) error {
	return schema.Alter(ctx, "transactions", func(table *schema.Blueprint) {
		table.Index("account_id", "type")
		table.Index("to_account_id", "type")
		table.Index("category_id")
		table.Index("type", "transacted_on")
	})
}
