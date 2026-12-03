package dashboard

import (
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

type DailyTotal struct {
	TransactedOn date.Date `json:"transacted_on"`
	Type         string    `json:"type"`
	Total        int64     `json:"total"`
}

type MonthFlow struct {
	Month string `json:"month"`
	In    int64  `json:"in"`
	Out   int64  `json:"out"`
}

type BalancePoint struct {
	Date    date.Date `json:"date"`
	Balance int64     `json:"balance"`
}

type CategoryTotal struct {
	Name  string `json:"name"`
	Type  string `json:"type"`
	Total int64  `json:"total"`
}

func Show(r *web.Request) *web.Response {
	accounts, err := models.AccountBalances(r)
	if err != nil {
		return web.Fail(err)
	}

	today := date.Today(r)
	monthStart := date.Date{Year: today.Year, Month: today.Month, Day: 1}
	thisMonth := model.Query[models.Transaction]().WhereGe("transacted_on", monthStart).WhereLe("transacted_on", today)

	monthIn, err := thisMonth.WhereEq("type", models.Income).Sum[int64](r, "amount")
	if err != nil {
		return web.Fail(err)
	}
	monthOut, err := thisMonth.WhereEq("type", models.Expense).Sum[int64](r, "amount")
	if err != nil {
		return web.Fail(err)
	}

	byCategory, err := db.Select[CategoryTotal](r, `
		select coalesce(c.name, 'Tanpa kategori') as name, t.type, sum(t.amount) as total
		from transactions t
		left join categories c on c.id = t.category_id
		where t.type in ('in', 'out') and t.transacted_on >= ? and t.transacted_on <= ?
		group by c.name, t.type
		order by total desc`, monthStart, today)
	if err != nil {
		return web.Fail(err)
	}

	recent, err := model.Query[models.Transaction]().
		With("account", "to_account", "category").
		OrderByDesc("transacted_on").
		OrderByDesc("id").
		Limit(8).
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	flow, trend, err := charts(r, accounts, today)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Dashboard", inertia.Props{
		"flow":       flow,
		"trend":      trend,
		"accounts":   accounts,
		"month":      map[string]any{"start": monthStart, "end": today, "in": monthIn, "out": monthOut},
		"byCategory": byCategory,
		"recent":     recent,
	})
}

func charts(r *web.Request, accounts []models.AccountBalance, today date.Date) ([]MonthFlow, []BalancePoint, error) {
	flowStart := date.Date{Year: today.Year, Month: today.Month, Day: 1}.AddMonths(-5)
	trendStart := today.AddDays(-29)
	since := flowStart
	if trendStart.Before(since) {
		since = trendStart
	}

	daily, err := db.Select[DailyTotal](r, `
		select transacted_on, type, sum(amount) as total
		from transactions
		where type in ('in', 'out') and transacted_on >= ? and transacted_on <= ?
		group by transacted_on, type`, since, today)
	if err != nil {
		return nil, nil, err
	}

	flow := make([]MonthFlow, 6)
	for i := range flow {
		flow[i].Month = flowStart.AddMonths(i).Format("2006-01")
	}

	var balance int64
	for _, a := range accounts {
		balance += a.Balance
	}
	netByDay := map[date.Date]int64{}

	for _, d := range daily {
		net := d.Total
		if d.Type == string(models.Expense) {
			net = -net
		}
		netByDay[d.TransactedOn] += net

		for i := range flow {
			if flow[i].Month == d.TransactedOn.Format("2006-01") {
				if net > 0 {
					flow[i].In += d.Total
				} else {
					flow[i].Out += d.Total
				}
			}
		}
	}

	trend := make([]BalancePoint, 30)
	for i := 29; i >= 0; i-- {
		day := trendStart.AddDays(i)
		trend[i] = BalancePoint{Date: day, Balance: balance}
		balance -= netByDay[day]
	}

	return flow, trend, nil
}
