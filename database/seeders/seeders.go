package seeders

import (
	"context"

	laravel "go.laravel.com"
	"go.laravel.com/date"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database},
	{Name: "cashbook", Run: cashbook},
}

func database(ctx context.Context) error {
	_, err := factories.User.Create(ctx, func(user *models.User) {
		user.Name = "Test User"
		user.Email = "test@example.com"
	})

	return err
}

func cashbook(ctx context.Context) error {
	tunai := models.Account{Name: "Kas Tunai", OpeningBalance: 500_000}
	bank := models.Account{Name: "Rekening Bank", OpeningBalance: 5_000_000}
	for _, account := range []*models.Account{&tunai, &bank} {
		if err := model.Create(ctx, account); err != nil {
			return err
		}
	}

	categories := map[string]*models.Category{
		"Gaji":         {Name: "Gaji", Type: models.CategoryIncome},
		"Penjualan":    {Name: "Penjualan", Type: models.CategoryIncome},
		"Makan":        {Name: "Makan & Minum", Type: models.CategoryExpense},
		"Transportasi": {Name: "Transportasi", Type: models.CategoryExpense},
		"Tagihan":      {Name: "Listrik & Internet", Type: models.CategoryExpense},
	}
	for _, category := range categories {
		if err := model.Create(ctx, category); err != nil {
			return err
		}
	}

	today := date.Today(ctx)
	note := func(s string) *string { return &s }
	transactions := []models.Transaction{
		{Type: models.Income, AccountID: bank.ID, CategoryID: &categories["Gaji"].ID, Amount: 8_000_000, TransactedOn: today.AddDays(-10), Description: note("Gaji bulanan")},
		{Type: models.Transfer, AccountID: bank.ID, ToAccountID: &tunai.ID, Amount: 1_000_000, TransactedOn: today.AddDays(-8), Description: note("Tarik tunai")},
		{Type: models.Expense, AccountID: tunai.ID, CategoryID: &categories["Makan"].ID, Amount: 75_000, TransactedOn: today.AddDays(-5), Description: note("Makan siang tim")},
		{Type: models.Expense, AccountID: bank.ID, CategoryID: &categories["Tagihan"].ID, Amount: 450_000, TransactedOn: today.AddDays(-3), Description: note("Internet bulan ini")},
		{Type: models.Income, AccountID: tunai.ID, CategoryID: &categories["Penjualan"].ID, Amount: 250_000, TransactedOn: today.AddDays(-1), Description: note("Jual barang bekas")},
		{Type: models.Expense, AccountID: tunai.ID, CategoryID: &categories["Transportasi"].ID, Amount: 30_000, TransactedOn: today, Description: note("Ojek online")},
	}
	for i := range transactions {
		if err := model.Create(ctx, &transactions[i]); err != nil {
			return err
		}
	}

	return nil
}
