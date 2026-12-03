package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/accounts"
	"app/handlers/categories"
	"app/handlers/dashboard"
	"app/handlers/transactions"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", dashboard.Show).Name("dashboard")

	route.Resource("accounts", routing.Resource{
		Index:   accounts.Index,
		Create:  accounts.Create,
		Store:   accounts.Store,
		Edit:    accounts.Edit,
		Update:  accounts.Update,
		Destroy: accounts.Destroy,
	})

	route.Resource("categories", routing.Resource{
		Index:   categories.Index,
		Store:   categories.Store,
		Edit:    categories.Edit,
		Update:  categories.Update,
		Destroy: categories.Destroy,
	})

	route.Resource("transactions", routing.Resource{
		Index:   transactions.Index,
		Create:  transactions.Create,
		Store:   transactions.Store,
		Edit:    transactions.Edit,
		Update:  transactions.Update,
		Destroy: transactions.Destroy,
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
