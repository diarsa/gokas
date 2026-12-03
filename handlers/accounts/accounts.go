package accounts

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type AccountForm struct {
	Name           string  `json:"name"`
	Description    *string `json:"description"`
	OpeningBalance int64   `json:"opening_balance"`
}

func (f *AccountForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Description, rule.Max(255)),
		rule.Field(&f.OpeningBalance, rule.Min(0)),
	)
}

func Index(r *web.Request) *web.Response {
	accounts, err := models.AccountBalances(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Accounts/Index", inertia.Props{"accounts": accounts})
}

func Create(r *web.Request) *web.Response {
	return inertia.Render("Accounts/Form", inertia.Props{"account": nil})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[AccountForm]()
	if err != nil {
		return web.Fail(err)
	}

	account := models.Account{Name: form.Name, Description: form.Description, OpeningBalance: form.OpeningBalance}
	if err := model.Create(r, &account); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kas berhasil ditambahkan.")

	return web.RedirectRoute("accounts.index")
}

func Edit(r *web.Request) *web.Response {
	account, err := model.FromRoute[models.Account](r, "account")
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Accounts/Form", inertia.Props{"account": account})
}

func Update(r *web.Request) *web.Response {
	account, err := model.FromRoute[models.Account](r, "account")
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[AccountForm]()
	if err != nil {
		return web.Fail(err)
	}

	account.Name = form.Name
	account.Description = form.Description
	account.OpeningBalance = form.OpeningBalance
	if err := model.Save(r, &account); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kas berhasil diperbarui.")

	return web.RedirectRoute("accounts.index")
}

func Destroy(r *web.Request) *web.Response {
	account, err := model.FromRoute[models.Account](r, "account")
	if err != nil {
		return web.Fail(err)
	}

	used, err := account.HasTransactions(r)
	if err != nil {
		return web.Fail(err)
	}
	if used {
		inertia.Flash(r, "error", "Kas tidak bisa dihapus karena masih memiliki transaksi.")
		return web.RedirectRoute("accounts.index")
	}

	if err := model.Delete(r, &account); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kas berhasil dihapus.")

	return web.RedirectRoute("accounts.index")
}
