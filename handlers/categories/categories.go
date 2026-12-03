package categories

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type CategoryForm struct {
	Name string              `json:"name"`
	Type models.CategoryType `json:"type"`
}

func (f *CategoryForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Type, rule.Required, rule.In(models.CategoryIncome, models.CategoryExpense)),
	)
}

func Index(r *web.Request) *web.Response {
	categories, err := model.Query[models.Category]().OrderBy("type").OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Categories/Index", inertia.Props{"categories": categories})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[CategoryForm]()
	if err != nil {
		return web.Fail(err)
	}

	category := models.Category{Name: form.Name, Type: form.Type}
	if err := model.Create(r, &category); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kategori berhasil ditambahkan.")

	return web.RedirectRoute("categories.index")
}

func Edit(r *web.Request) *web.Response {
	category, err := model.FromRoute[models.Category](r, "category")
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Categories/Edit", inertia.Props{"category": category})
}

func Update(r *web.Request) *web.Response {
	category, err := model.FromRoute[models.Category](r, "category")
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[CategoryForm]()
	if err != nil {
		return web.Fail(err)
	}

	category.Name = form.Name
	category.Type = form.Type
	if err := model.Save(r, &category); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kategori berhasil diperbarui.")

	return web.RedirectRoute("categories.index")
}

func Destroy(r *web.Request) *web.Response {
	category, err := model.FromRoute[models.Category](r, "category")
	if err != nil {
		return web.Fail(err)
	}

	used, err := category.HasTransactions(r)
	if err != nil {
		return web.Fail(err)
	}
	if used {
		inertia.Flash(r, "error", "Kategori tidak bisa dihapus karena dipakai transaksi.")
		return web.RedirectRoute("categories.index")
	}

	if err := model.Delete(r, &category); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kategori berhasil dihapus.")

	return web.RedirectRoute("categories.index")
}
