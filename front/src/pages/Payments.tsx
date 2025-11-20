import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { api } from "@/lib/api";
import {
  BankAccount,
  PaginatedResponse,
  Payment,
  PaymentMethod,
  TitleInstallment,
} from "@/types/api";
import { ArrowUpDown, Plus, Trash2 } from "lucide-react";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

const formatDate = (date?: string | null) =>
  date ? format(new Date(date), "dd/MM/yyyy", { locale: ptBR }) : "-";

export default function Payments() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    status: "",
    search: "",
    paid_start: "",
    paid_end: "",
    orderBy: "paid_at",
    orderType: "DESC" as "ASC" | "DESC",
  });

  const [paymentModal, setPaymentModal] = useState<{ payment?: Payment } | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    title_installment_id: "",
    value: "",
    paid_at: "",
    sender_bank_account_id: "",
    receiver_bank_account_id: "",
    payment_method_id: "",
    note: "",
  });

  const { data: masterData } = useQuery({
    queryKey: ["payments-master"],
    queryFn: async () => {
      const [banks, paymentMethods] = await Promise.all([
        api.get<PaginatedResponse<BankAccount>>("/bank_accounts", { params: { per_page: 200 } }),
        api.get<PaginatedResponse<PaymentMethod>>("/payment_methods", { params: { per_page: 200 } }),
      ]);
      return {
        bankAccounts: banks.data.result,
        paymentMethods: paymentMethods.data.result,
      };
    },
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ["payments", page, filters],
    queryFn: async () => {
      const params: Record<string, string | number | undefined> = {
        page,
        per_page: 20,
      };
      const filterBy: string[] = [];
      const filterType: string[] = [];
      const filterValue: string[] = [];
      if (filters.status) {
        filterBy.push("status");
        filterType.push("eq");
        filterValue.push(filters.status);
      }
      if (filters.search) {
        filterBy.push("title_installment_id");
        filterType.push("like");
        filterValue.push(filters.search);
      }
      if (filters.paid_start) {
        filterBy.push("paid_at");
        filterType.push("ge");
        filterValue.push(filters.paid_start);
      }
      if (filters.paid_end) {
        filterBy.push("paid_at");
        filterType.push("le");
        filterValue.push(filters.paid_end);
      }
      if (filterBy.length) {
        params.filterBy = filterBy.join(",");
        params.filterType = filterType.join(",");
        params.filterValue = filterValue.join(",");
      }
      if (filters.orderBy) {
        params.orderBy = filters.orderBy;
        params.orderType = filters.orderType;
      }
      const { data } = await api.get<PaginatedResponse<Payment>>("/payments", { params });
      return data;
    },
  });

  const payments = data?.result ?? [];
  const installmentIds = useMemo(
    () => Array.from(new Set(payments.map((p) => p.title_installment_id))),
    [payments],
  );

  const { data: installments = [] } = useQuery({
    queryKey: ["payments-installments", installmentIds.join("|")],
    enabled: installmentIds.length > 0,
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<TitleInstallment>>(
        "/title_installmentes",
        {
          params: {
            filterBy: "id",
            filterType: "in",
            filterValue: installmentIds.join("|"),
            per_page: installmentIds.length,
          },
        },
      );
      return data.result;
    },
  });

  const installmentMap = useMemo(() => {
    const map: Record<string, TitleInstallment> = {};
    installments.forEach((i) => {
      map[i.id] = i;
    });
    return map;
  }, [installments]);

  const bankLabel = (id?: string) => {
    if (!id) return "-";
    const found = masterData?.bankAccounts.find((b) => b.id === id);
    return found ? `${found.bank_name} (${found.account_number})` : id;
  };

  const paymentMethodLabel = (id?: string) => {
    if (!id) return "-";
    const found = masterData?.paymentMethods.find((pm) => pm.id === id);
    return found ? found.name : id;
  };

  const openPaymentModal = (payment?: Payment) => {
    setPaymentModal({ payment });
    setPaymentForm({
      title_installment_id: payment?.title_installment_id || "",
      value: payment ? String(payment.value) : "",
      paid_at: payment ? payment.paid_at.substring(0, 10) : "",
      sender_bank_account_id: payment?.sender_bank_account_id || "",
      receiver_bank_account_id: payment?.receiver_bank_account_id || "",
      payment_method_id: payment?.payment_method_id || "",
      note: payment?.note || "",
    });
  };

  const paymentMutation = useMutation({
    mutationFn: async () => {
      if (paymentModal?.payment) {
        await api.put(`/payments/${paymentModal.payment.id}`, {
          value: parseFloat(paymentForm.value || "0"),
          paid_at: paymentForm.paid_at,
          sender_bank_account_id: paymentForm.sender_bank_account_id,
          receiver_bank_account_id: paymentForm.receiver_bank_account_id,
          payment_method_id: paymentForm.payment_method_id,
          note: paymentForm.note || undefined,
        });
      } else {
        if (!paymentForm.title_installment_id) {
          throw new Error("Informe a parcela (ID) antes de salvar.");
        }
        await api.post("/payments", {
          title_installment_id: paymentForm.title_installment_id,
          value: parseFloat(paymentForm.value || "0"),
          paid_at: paymentForm.paid_at,
          sender_bank_account_id: paymentForm.sender_bank_account_id,
          receiver_bank_account_id: paymentForm.receiver_bank_account_id,
          payment_method_id: paymentForm.payment_method_id,
          note: paymentForm.note || undefined,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      toast({ title: "Pagamento salvo" });
      setPaymentModal(null);
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao salvar pagamento",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });

  const deletePayment = useMutation({
    mutationFn: (id: string) => api.delete(`/payments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      toast({ title: "Pagamento removido" });
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao remover pagamento",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });

  const conciliateMutation = useMutation({
    mutationFn: (id: string) => api.post(`/payments/${id}/conciliate`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      toast({ title: "Pagamento conciliado" });
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao conciliar pagamento",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });

  const voidMutation = useMutation({
    mutationFn: (id: string) => api.post(`/payments/${id}/void`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      toast({ title: "Pagamento estornado" });
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao estornar pagamento",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });

  const toggleSort = (field: string) => {
    setFilters((prev) => {
      if (prev.orderBy === field) {
        return { ...prev, orderType: prev.orderType === "ASC" ? "DESC" : "ASC" };
      }
      return { ...prev, orderBy: field, orderType: "ASC" };
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Pagamentos</h1>
            <p className="text-muted-foreground">
              Liste, concilie e estorne pagamentos registrados
            </p>
          </div>
          <Button onClick={() => openPaymentModal()}>
            <Plus className="h-4 w-4 mr-2" />
            Novo pagamento
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filtros</CardTitle>
            <CardDescription>Refine a listagem para localizar pagamentos</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2 items-center">
              <Select
                value={filters.status}
                onValueChange={(v) => {
                  setFilters((prev) => ({ ...prev, status: v }));
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="registered">Registrado</SelectItem>
                  <SelectItem value="conciled">Conciliado</SelectItem>
                  <SelectItem value="voided">Estornado</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="Buscar por parcela (ID)"
                value={filters.search}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, search: e.target.value }));
                  setPage(1);
                }}
                className="w-[240px]"
              />
              <div className="flex items-center gap-2">
                <Label className="text-xs text-muted-foreground w-20">Pago de</Label>
                <Input
                  type="date"
                  value={filters.paid_start}
                  onChange={(e) => {
                    setFilters((prev) => ({ ...prev, paid_start: e.target.value }));
                    setPage(1);
                  }}
                />
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs text-muted-foreground w-20">Pago até</Label>
                <Input
                  type="date"
                  value={filters.paid_end}
                  onChange={(e) => {
                    setFilters((prev) => ({ ...prev, paid_end: e.target.value }));
                    setPage(1);
                  }}
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilters({
                    status: "",
                    search: "",
                    paid_start: "",
                    paid_end: "",
                    orderBy: "paid_at",
                    orderType: "DESC",
                  });
                  setPage(1);
                }}
              >
                Limpar
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Listagem</CardTitle>
                <CardDescription>Pagamentos paginados conforme filtros</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleSort("paid_at")}
                className="gap-1"
              >
                Ordenar por data <ArrowUpDown className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-8 text-center text-muted-foreground">Carregando...</div>
            ) : error ? (
              <div className="py-8 text-center text-destructive">
                Erro ao carregar pagamentos. Confirme a API.
              </div>
            ) : !payments.length ? (
              <div className="py-8 text-center text-muted-foreground">Nenhum pagamento encontrado.</div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Parcela</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>
                        <Button variant="ghost" size="sm" className="px-0" onClick={() => toggleSort("paid_at")}>
                          Pago em <ArrowUpDown className="h-4 w-4 ml-1" />
                        </Button>
                      </TableHead>
                      <TableHead className="text-right">
                        <Button variant="ghost" size="sm" className="px-0" onClick={() => toggleSort("value")}>
                          Valor <ArrowUpDown className="h-4 w-4 ml-1" />
                        </Button>
                      </TableHead>
                      <TableHead>Conta origem</TableHead>
                      <TableHead>Conta destino</TableHead>
                      <TableHead>Forma</TableHead>
                      <TableHead>Observação</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>
                          <div className="text-sm font-medium">{p.title_installment_id.slice(0, 8)}...</div>
                          <div className="text-xs text-muted-foreground">
                            {formatDate(installmentMap[p.title_installment_id]?.due_date)} —{" "}
                            {formatCurrency(Number(installmentMap[p.title_installment_id]?.value || 0))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            p.status === "conciled" ? "outline" : p.status === "voided" ? "destructive" : "secondary"
                          }>
                            {p.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(p.paid_at)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(p.value)}</TableCell>
                        <TableCell className="text-muted-foreground">{bankLabel(p.sender_bank_account_id)}</TableCell>
                        <TableCell className="text-muted-foreground">{bankLabel(p.receiver_bank_account_id)}</TableCell>
                        <TableCell className="text-muted-foreground">{paymentMethodLabel(p.payment_method_id)}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{p.note || "-"}</TableCell>
                        <TableCell className="text-right space-x-2">
                          {p.status === "registered" && (
                            <>
                              <Button variant="outline" size="sm" onClick={() => conciliateMutation.mutate(p.id)}>
                                Conciliar
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => voidMutation.mutate(p.id)}>
                                Estornar
                              </Button>
                            </>
                          )}
                          {p.status === "conciled" && (
                            <Badge variant="outline" className="mr-2">Conciliado</Badge>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => openPaymentModal(p)}>
                            Editar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (window.confirm("Remover pagamento?")) {
                                deletePayment.mutate(p.id);
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {data && data.total_page > 1 && (
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Página {page} de {data.total_page} ({data.total} pagamentos)
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page === 1}>
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={page === data.total_page}
                  >
                    Próxima
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!paymentModal} onOpenChange={(open) => !open && setPaymentModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{paymentModal?.payment ? "Editar pagamento" : "Novo pagamento"}</DialogTitle>
            <DialogDescription>Informe os dados do pagamento</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            {!paymentModal?.payment && (
              <div className="space-y-2 col-span-2">
                <Label>Parcela (ID)</Label>
                <Input
                  placeholder="UUID da parcela"
                  value={paymentForm.title_installment_id}
                  onChange={(e) =>
                    setPaymentForm((prev) => ({ ...prev, title_installment_id: e.target.value }))
                  }
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>Valor</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={paymentForm.value}
                onChange={(e) => setPaymentForm((prev) => ({ ...prev, value: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Pago em</Label>
              <Input
                type="date"
                value={paymentForm.paid_at}
                onChange={(e) => setPaymentForm((prev) => ({ ...prev, paid_at: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Conta origem</Label>
              <Select
                value={paymentForm.sender_bank_account_id}
                onValueChange={(v) => setPaymentForm((prev) => ({ ...prev, sender_bank_account_id: v }))}
              >
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {masterData?.bankAccounts.map((ba) => (
                    <SelectItem key={ba.id} value={ba.id}>
                      {ba.bank_name} - {ba.account_number}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Conta destino</Label>
              <Select
                value={paymentForm.receiver_bank_account_id}
                onValueChange={(v) => setPaymentForm((prev) => ({ ...prev, receiver_bank_account_id: v }))}
              >
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {masterData?.bankAccounts.map((ba) => (
                    <SelectItem key={ba.id} value={ba.id}>
                      {ba.bank_name} - {ba.account_number}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Forma de pagamento</Label>
              <Select
                value={paymentForm.payment_method_id}
                onValueChange={(v) => setPaymentForm((prev) => ({ ...prev, payment_method_id: v }))}
              >
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {masterData?.paymentMethods.map((pm) => (
                    <SelectItem key={pm.id} value={pm.id}>{pm.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Observação</Label>
              <Input
                value={paymentForm.note}
                onChange={(e) => setPaymentForm((prev) => ({ ...prev, note: e.target.value }))}
                placeholder="Opcional"
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setPaymentModal(null)}>Cancelar</Button>
            <Button onClick={() => paymentMutation.mutate()} disabled={paymentMutation.isPending}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
