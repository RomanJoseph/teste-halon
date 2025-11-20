import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { AnalyticsOverview, CashflowPoint, RecentPaymentSummary } from "@/types/api";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

const monthLabel = (ym: string) => {
  const [y, m] = ym.split("-").map((n) => Number(n));
  return format(new Date(Date.UTC(y, m - 1, 1)), "MMM/yy", { locale: ptBR });
};

export default function Dashboard() {
  const [months, setMonths] = useState(6);
  const [direction, setDirection] = useState<"ALL" | "IN" | "OUT">("ALL");

  const { data: overview } = useQuery({
    queryKey: ["analytics-overview"],
    queryFn: async () => {
      const { data } = await api.get<AnalyticsOverview>("/analytics/overview");
      return data;
    },
  });

  const { data: cashflow = [] } = useQuery({
    queryKey: ["analytics-cashflow", months, direction],
    queryFn: async () => {
      const { data } = await api.get<CashflowPoint[]>("/analytics/cashflow", {
        params: { months, direction: direction === "ALL" ? undefined : direction },
      });
      return data;
    },
  });

  const { data: recent = [] } = useQuery({
    queryKey: ["analytics-recent-payments", direction],
    queryFn: async () => {
      const { data } = await api.get<RecentPaymentSummary[]>("/analytics/recent-payments", {
        params: { limit: 5, direction: direction === "ALL" ? undefined : direction },
      });
      return data;
    },
  });

  const maxBar = Math.max(
    ...cashflow.map((c) => Math.max(c.to_receive, c.to_pay)),
    1,
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Visão rápida de saúde financeira</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filtros rápidos</CardTitle>
            <CardDescription>Escolha janela de tempo e direção</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Meses</p>
              <Select value={String(months)} onValueChange={(v) => setMonths(Number(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 meses</SelectItem>
                  <SelectItem value="6">6 meses</SelectItem>
                  <SelectItem value="12">12 meses</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Direção</p>
              <Select value={direction} onValueChange={(v) => setDirection(v as "ALL" | "IN" | "OUT")}>
                <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Todos</SelectItem>
                  <SelectItem value="IN">Receber</SelectItem>
                  <SelectItem value="OUT">Pagar</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardDescription>A receber (pendente)</CardDescription>
              <CardTitle className="text-2xl">
                {formatCurrency(overview?.to_receive_pending || 0)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>A pagar (pendente)</CardDescription>
              <CardTitle className="text-2xl">
                {formatCurrency(overview?.to_pay_pending || 0)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Vencidos</CardDescription>
              <CardTitle className="text-2xl flex items-center gap-2">
                {formatCurrency(overview?.overdue_total || 0)}
                <Badge variant="destructive">
                  {overview?.overdue_count || 0}{" "}{overview?.overdue_count === 1 ? "título" : "títulos"}
                </Badge>
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Recebido no mês</CardDescription>
              <CardTitle className="text-2xl">
                {formatCurrency(overview?.paid_this_month_in || 0)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Pago no mês</CardDescription>
              <CardTitle className="text-2xl">
                {formatCurrency(overview?.paid_this_month_out || 0)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card className="md:col-span-2 lg:col-span-3">
            <CardHeader>
              <CardTitle>Distribuição atual</CardTitle>
              <CardDescription>Pendências e vencidos (overview)</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-3">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">A receber</p>
                <div className="h-3 rounded bg-green-100 dark:bg-green-900/40">
                  <div className="h-3 rounded bg-green-500" style={{ width: "100%" }} />
                </div>
                <p className="text-sm font-semibold">{formatCurrency(overview?.to_receive_pending || 0)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">A pagar</p>
                <div className="h-3 rounded bg-red-100 dark:bg-red-900/40">
                  <div className="h-3 rounded bg-red-500" style={{ width: "100%" }} />
                </div>
                <p className="text-sm font-semibold">{formatCurrency(overview?.to_pay_pending || 0)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Vencidos</p>
                <div className="h-3 rounded bg-amber-100 dark:bg-amber-900/40">
                  <div className="h-3 rounded bg-amber-500" style={{ width: "100%" }} />
                </div>
                <p className="text-sm font-semibold">
                  {formatCurrency(overview?.overdue_total || 0)} ({overview?.overdue_count || 0} títulos)
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Fluxo de caixa (janela selecionada)</CardTitle>
              <CardDescription>Valores pendentes por mês</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {cashflow.length === 0 ? (
                <p className="text-muted-foreground text-sm">Sem dados suficientes.</p>
              ) : (
                cashflow.map((row) => (
                  <div key={row.month} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{monthLabel(row.month)}</span>
                      <span className="text-muted-foreground">Receber x Pagar</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="h-3 rounded bg-green-100 dark:bg-green-900/40">
                        <div
                          className="h-3 rounded bg-green-500"
                          style={{ width: `${(row.to_receive / maxBar) * 100}%` }}
                        />
                      </div>
                      <div className="h-3 rounded bg-red-100 dark:bg-red-900/40">
                        <div
                          className="h-3 rounded bg-red-500"
                          style={{ width: `${(row.to_pay / maxBar) * 100}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{formatCurrency(row.to_receive)} a receber</span>
                        <span>{formatCurrency(row.to_pay)} a pagar</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pagamentos recentes</CardTitle>
              <CardDescription>Últimos registros conciliados/registrados</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {recent.length === 0 ? (
                <p className="text-muted-foreground text-sm">Nenhum pagamento encontrado.</p>
              ) : (
                recent.map((p) => (
                  <div key={p.id} className="border rounded p-3 flex flex-col gap-1">
                    <div className="flex justify-between items-center">
                      <div className="font-medium">{p.title_description || "Título"}</div>
                      <Badge variant={p.direction === "IN" ? "outline" : "secondary"}>
                        {p.direction === "IN" ? "Receber" : "Pagar"}
                      </Badge>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{formatCurrency(p.value)}</span>
                      <span>{format(new Date(p.paid_at), "dd/MM/yyyy", { locale: ptBR })}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Parcela {p.title_installment_id.slice(0, 8)}... • Status: {p.status}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
