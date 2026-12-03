package commands

import (
	"context"
	"flag"
	"fmt"
	"math/rand/v2"
	"time"

	"go.laravel.com/console"
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/models"
)

const dummyPrefix = "Dummy · "

// SeedDummy fills the cash book with generated transactions for load testing.
type SeedDummy struct {
	years    int
	perDay   int
	accounts int
	clean    bool
}

func (*SeedDummy) Name() string { return "cashbook:dummy" }
func (*SeedDummy) Description() string {
	return "Isi data dummy (kas, kategori, transaksi) sebanyak N tahun untuk uji performa"
}

func (s *SeedDummy) Flags(flags *flag.FlagSet) {
	flags.IntVar(&s.years, "years", 1, "Jumlah tahun data mundur dari hari ini")
	flags.IntVar(&s.perDay, "per-day", 30, "Rata-rata transaksi per hari")
	flags.IntVar(&s.accounts, "accounts", 5, "Jumlah kas dummy")
	flags.BoolVar(&s.clean, "clean", false, "Hapus semua data dummy sebelumnya (tanpa membuat baru jika --years=0)")
}

func (s *SeedDummy) Run(ctx context.Context, c *console.Console) error {
	if s.years < 0 || s.perDay < 1 || s.accounts < 2 {
		return fmt.Errorf("opsi tidak valid: --years >= 0, --per-day >= 1, --accounts >= 2")
	}

	if s.clean {
		if err := cleanDummy(ctx); err != nil {
			return err
		}
		c.Success("Data dummy lama dihapus.")
	}
	if s.years == 0 {
		return nil
	}

	accountIDs, err := createDummyAccounts(ctx, s.accounts)
	if err != nil {
		return err
	}
	income, expense, err := createDummyCategories(ctx)
	if err != nil {
		return err
	}

	today := date.Today(ctx)
	start := today.AddYears(-s.years)
	days := start.DaysUntil(today) + 1
	bar := c.Progress(days, fmt.Sprintf("Membuat transaksi %d tahun (±%d/hari)...", s.years, s.perDay))

	began := time.Now()
	now := date.Now(ctx)
	total := 0
	batch := make([]db.Values, 0, batchSize)

	flush := func() error {
		if len(batch) == 0 {
			return nil
		}
		err := db.Transaction(ctx, func(ctx context.Context) error {
			_, err := db.Exec(ctx, "insert into transactions (type, account_id, to_account_id, category_id, amount, transacted_on, description, created_at, updated_at) values ?",
				db.Rows(batch, "type", "account_id", "to_account_id", "category_id", "amount", "transacted_on", "description", "created_at", "updated_at"))
			return err
		})
		total += len(batch)
		batch = batch[:0]
		return err
	}

	err = func() error {
		for d := 0; d < days; d++ {
			day := start.AddDays(d)
			for range rand.IntN(s.perDay*2) + 1 {
				batch = append(batch, dummyTransaction(day, now, accountIDs, income, expense))
				if len(batch) == batchSize {
					if err := flush(); err != nil {
						return err
					}
				}
			}
			bar.Advance(1)
		}
		return flush()
	}()
	if err != nil {
		bar.Fail("Gagal membuat data dummy.")
		return err
	}

	bar.Finish(fmt.Sprintf("%d transaksi dibuat dalam %s.", total, time.Since(began).Round(time.Millisecond)))

	return nil
}

// SQLite caps a statement at 32,766 parameters; 9 columns × 3,000 rows stays below it...
const batchSize = 3000

var (
	incomeNames  = []string{"Gaji", "Penjualan", "Bonus", "Bunga Bank", "Komisi"}
	expenseNames = []string{"Makan & Minum", "Transportasi", "Belanja", "Listrik", "Internet", "Sewa", "Kesehatan", "Hiburan"}
	descriptions = []string{"Pembayaran", "Pembelian", "Setoran", "Tagihan bulanan", "Transaksi harian", "Invoice", "Nota"}
)

func dummyTransaction(day date.Date, now time.Time, accounts, income, expense []int64) db.Values {
	account := accounts[rand.IntN(len(accounts))]
	row := db.Values{
		"account_id":    account,
		"to_account_id": nil,
		"category_id":   nil,
		"transacted_on": day,
		"description":   fmt.Sprintf("%s #%d", descriptions[rand.IntN(len(descriptions))], rand.IntN(99999)),
		"created_at":    now,
		"updated_at":    now,
	}

	switch n := rand.IntN(100); {
	case n < 35:
		row["type"] = models.Income
		row["category_id"] = income[rand.IntN(len(income))]
		row["amount"] = int64(rand.IntN(2000)+20) * 1000
	case n < 92:
		row["type"] = models.Expense
		row["category_id"] = expense[rand.IntN(len(expense))]
		row["amount"] = int64(rand.IntN(1500)+1) * 500
	default:
		to := accounts[rand.IntN(len(accounts))]
		for to == account {
			to = accounts[rand.IntN(len(accounts))]
		}
		row["type"] = models.Transfer
		row["to_account_id"] = to
		row["amount"] = int64(rand.IntN(500)+10) * 10000
	}

	return row
}

func createDummyAccounts(ctx context.Context, n int) ([]int64, error) {
	ids := make([]int64, n)
	for i := range n {
		account := models.Account{Name: fmt.Sprintf("%sKas %d", dummyPrefix, i+1), OpeningBalance: int64(rand.IntN(50)+1) * 1_000_000}
		if err := model.Create(ctx, &account); err != nil {
			return nil, err
		}
		ids[i] = account.ID
	}
	return ids, nil
}

func createDummyCategories(ctx context.Context) (income, expense []int64, err error) {
	for _, set := range []struct {
		names []string
		typ   models.CategoryType
		ids   *[]int64
	}{{incomeNames, models.CategoryIncome, &income}, {expenseNames, models.CategoryExpense, &expense}} {
		for _, name := range set.names {
			category, err := model.Query[models.Category]().WhereEq("name", dummyPrefix+name).WhereEq("type", set.typ).First(ctx)
			if db.IsNotFound(err) {
				category = models.Category{Name: dummyPrefix + name, Type: set.typ}
				err = model.Create(ctx, &category)
			}
			if err != nil {
				return nil, nil, err
			}
			*set.ids = append(*set.ids, category.ID)
		}
	}
	return income, expense, nil
}

func cleanDummy(ctx context.Context) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		dummies := db.Table("accounts").Where("name", "like", dummyPrefix+"%").Select("id")
		for _, column := range []string{"account_id", "to_account_id"} {
			if _, err := db.Table("transactions").WhereIn(column, dummies).Delete(ctx); err != nil {
				return err
			}
		}
		if _, err := db.Table("transactions").WhereIn("category_id", db.Table("categories").Where("name", "like", dummyPrefix+"%").Select("id")).Delete(ctx); err != nil {
			return err
		}
		if _, err := db.Table("accounts").Where("name", "like", dummyPrefix+"%").Delete(ctx); err != nil {
			return err
		}
		_, err := db.Table("categories").Where("name", "like", dummyPrefix+"%").Delete(ctx)
		return err
	})
}
