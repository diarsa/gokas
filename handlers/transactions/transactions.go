package transactions

import (
	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type TransactionForm struct {
	Type         models.TransactionType `json:"type"`
	AccountID    int64                  `json:"account_id"`
	ToAccountID  *int64                 `json:"to_account_id"`
	CategoryID   *int64                 `json:"category_id"`
	Amount       int64                  `json:"amount"`
	TransactedOn date.Date              `json:"transacted_on"`
	Description  *string                `json:"description"`
}

func (f *TransactionForm) Rules() validation.Rules {
	isTransfer := f.Type == models.Transfer

	return validation.For(f,
		rule.Field(&f.Type, rule.Required, rule.In(models.Income, models.Expense, models.Transfer)),
		rule.Field(&f.AccountID, rule.Required, model.Exists[models.Account]()),
		rule.Field(&f.ToAccountID,
			rule.When(isTransfer, rule.Required, rule.Different(&f.AccountID)),
			rule.When(!isTransfer, rule.Prohibited),
			model.Exists[models.Account](),
		),
		rule.Field(&f.CategoryID, rule.When(isTransfer, rule.Prohibited), model.Exists[models.Category]()),
		rule.Field(&f.Amount, rule.Required, rule.Min(1)),
		rule.Field(&f.TransactedOn, rule.Required),
		rule.Field(&f.Description, rule.Max(255)),
	)
}

type TransactionFilters struct {
	Type      string     `json:"type"`
	AccountID *int64     `json:"account_id"`
	From      *date.Date `json:"from"`
	To        *date.Date `json:"to"`
	Q         string     `json:"q"`
}

func (f *TransactionFilters) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Type, rule.In(models.Income, models.Expense, models.Transfer)),
	)
}

func Index(r *web.Request) *web.Response {
	filters, err := r.Query[TransactionFilters]()
	if err != nil {
		return web.Fail(err)
	}

	query := model.Query[models.Transaction]().With("account", "to_account", "category")
	if filters.Type != "" {
		query = query.WhereEq("type", filters.Type)
	}
	if filters.AccountID != nil {
		id := *filters.AccountID
		query = query.WhereGroup(func(q *model.Builder[models.Transaction]) *model.Builder[models.Transaction] {
			return q.WhereEq("account_id", id).OrWhereEq("to_account_id", id)
		})
	}
	if filters.From != nil {
		query = query.WhereGe("transacted_on", *filters.From)
	}
	if filters.To != nil {
		query = query.WhereLe("transacted_on", *filters.To)
	}
	if filters.Q != "" {
		query = query.WhereLike("description", "%"+filters.Q+"%", false)
	}

	totalIn, err := query.WhereEq("type", models.Income).Sum[int64](r, "amount")
	if err != nil {
		return web.Fail(err)
	}
	totalOut, err := query.WhereEq("type", models.Expense).Sum[int64](r, "amount")
	if err != nil {
		return web.Fail(err)
	}

	transactions, err := query.OrderByDesc("transacted_on").OrderByDesc("id").Paginate(r, r.Page(20))
	if err != nil {
		return web.Fail(err)
	}

	accounts, err := model.Query[models.Account]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Transactions/Index", inertia.Props{
		"transactions": transactions.WithQueryString(),
		"accounts":     accounts,
		"filters":      filters,
		"summary":      map[string]int64{"in": totalIn, "out": totalOut},
	})
}

func Create(r *web.Request) *web.Response {
	return renderForm(r, nil)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[TransactionForm]()
	if err != nil {
		return web.Fail(err)
	}

	var transaction models.Transaction
	fill(&transaction, form)
	if err := model.Create(r, &transaction); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Transaksi berhasil disimpan.")

	return web.RedirectRoute("transactions.index")
}

func Edit(r *web.Request) *web.Response {
	transaction, err := model.FromRoute[models.Transaction](r, "transaction")
	if err != nil {
		return web.Fail(err)
	}

	return renderForm(r, &transaction)
}

func Update(r *web.Request) *web.Response {
	transaction, err := model.FromRoute[models.Transaction](r, "transaction")
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[TransactionForm]()
	if err != nil {
		return web.Fail(err)
	}

	fill(&transaction, form)
	if err := model.Save(r, &transaction); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Transaksi berhasil diperbarui.")

	return web.RedirectRoute("transactions.index")
}

func Destroy(r *web.Request) *web.Response {
	transaction, err := model.FromRoute[models.Transaction](r, "transaction")
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &transaction); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Transaksi berhasil dihapus.")

	return web.Back()
}

func fill(t *models.Transaction, form TransactionForm) {
	t.Type = form.Type
	t.AccountID = form.AccountID
	t.ToAccountID = nil
	t.CategoryID = nil
	if form.Type == models.Transfer {
		t.ToAccountID = form.ToAccountID
	} else {
		t.CategoryID = form.CategoryID
	}
	t.Amount = form.Amount
	t.TransactedOn = form.TransactedOn
	t.Description = form.Description
}

func renderForm(r *web.Request, transaction *models.Transaction) *web.Response {
	accounts, err := model.Query[models.Account]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	categories, err := model.Query[models.Category]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Transactions/Form", inertia.Props{
		"transaction": transaction,
		"accounts":    accounts,
		"categories":  categories,
		"today":       date.Today(r),
	})
}
