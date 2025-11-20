import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/badge-variants";
import { Plus, Filter, ArrowUpDown } from "lucide-react";
import { api } from "@/lib/api";
import { Title, PaginatedResponse, Category, Supplier, PaymentMethod, BankAccount } from "@/types/api";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";

export default function Titles() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [openForm, setOpenForm] = useState(false);
  const { toast } = useToast();

  const [form, setForm] = useState({
    direction: "OUT",
    total_value: "",
    issue_date: "",
    due_date: "",
    category_id: "",
    supplier_id: "",
    payment_method_id: "",
    bank_account_id: "",
    description: "",
    observation: "",
  });

  type InstallmentForm = { due_date: string; value: string };
  const [installments, setInstallments] = useState<InstallmentForm[]>([
    { due_date: "", value: "" },
  ]);

  const [filters, setFilters] = useState({
    status: "",
    direction: "",
    search: "",
    supplier_id: "",
    category_id: "",
    payment_method_id: "",
    bank_account_id: "",
    issue_start: "",
    issue_end: "",
    due_start: "",
    due_end: "",
    orderBy: "due_date",
    orderType: "ASC" as "ASC" | "DESC",
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ["titles", page, filters],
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
      if (filters.direction) {
        filterBy.push("direction");
        filterType.push("eq");
        filterValue.push(filters.direction);
      }
      if (filters.search) {
        filterBy.push("description");
        filterType.push("like");
        filterValue.push(filters.search);
      }
      if (filters.supplier_id) {
        filterBy.push("supplier_id");
        filterType.push("eq");
        filterValue.push(filters.supplier_id);
      }
      if (filters.category_id) {
        filterBy.push("category_id");
        filterType.push("eq");
        filterValue.push(filters.category_id);
      }
      if (filters.payment_method_id) {
        filterBy.push("payment_method_id");
        filterType.push("eq");
        filterValue.push(filters.payment_method_id);
      }
      if (filters.bank_account_id) {
        filterBy.push("bank_account_id");
        filterType.push("eq");
        filterValue.push(filters.bank_account_id);
      }
      if (filters.issue_start) {
        filterBy.push("issue_date");
        filterType.push("ge");
        filterValue.push(filters.issue_start);
      }
      if (filters.issue_end) {
        filterBy.push("issue_date");
        filterType.push("le");
        filterValue.push(filters.issue_end);
      }
      if (filters.due_start) {
        filterBy.push("due_date");
        filterType.push("ge");
        filterValue.push(filters.due_start);
      }
      if (filters.due_end) {
        filterBy.push("due_date");
        filterType.push("le");
        filterValue.push(filters.due_end);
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
      const { data } = await api.get<PaginatedResponse<Title>>("/titles", {
        params,
      });
      return data;
    },
  });

  const { data: masterData } = useQuery({
    queryKey: ["titles-form-master"],
    queryFn: async () => {
      const [categories, suppliers, paymentMethods, bankAccounts] = await Promise.all([
        api.get<PaginatedResponse<Category>>("/categories", { params: { per_page: 100 } }),
        api.get<PaginatedResponse<Supplier>>("/suppliers", { params: { per_page: 100 } }),
        api.get<PaginatedResponse<PaymentMethod>>("/payment_methods", { params: { per_page: 100 } }),
        api.get<PaginatedResponse<BankAccount>>("/bank_accounts", { params: { per_page: 100 } }),
      ]);
      return {
        categories: categories.data.result,
        suppliers: suppliers.data.result,
        paymentMethods: paymentMethods.data.result,
        bankAccounts: bankAccounts.data.result,
      };
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const numericTotal = parseFloat(form.total_value || "0");
      const installmentsPayload: { due_date: string; value: number }[] = installments
        .filter((i) => i.due_date && i.value)
        .map((i) => ({ due_date: i.due_date, value: parseFloat(i.value) }));

      const sumInstallments = installmentsPayload.reduce((acc, cur) => acc + cur.value, 0);
      if (Math.abs(sumInstallments - numericTotal) > 0.0001) {
        throw new Error("A soma das parcelas deve ser igual ao valor total");
      }

      await api.post("/titles", {
        direction: form.direction,
        total_value: numericTotal,
        issue_date: form.issue_date,
        due_date: form.due_date,
        category_id: form.category_id || undefined,
        supplier_id: form.supplier_id || undefined,
        payment_method_id: form.payment_method_id || undefined,
        bank_account_id: form.bank_account_id || undefined,
        description: form.description || undefined,
        observation: form.observation || undefined,
        installments: installmentsPayload,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["titles"] });
      toast({ title: "Título criado com sucesso" });
      setOpenForm(false);
      resetForm();
    },
    onError: (err: any) => {
      const message = err?.response?.data?.message || err.message || "Erro ao criar título.";
      toast({ title: "Erro", description: message, variant: "destructive" });
    },
  });

  const resetForm = () => {
    setForm({
      direction: "OUT",
      total_value: "",
      issue_date: "",
      due_date: "",
      category_id: "",
      supplier_id: "",
      payment_method_id: "",
      bank_account_id: "",
      description: "",
      observation: "",
    });
    setInstallments([{ due_date: "", value: "" }]);
  };

  const formattedData = useMemo(() => data?.result ?? [], [data]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (date: string) => {
    return format(new Date(date), "dd/MM/yyyy", { locale: ptBR });
  };

  const getDirectionLabel = (direction: string) => {
    return direction === "IN" ? "Receber" : "Pagar";
  };

  const toggleSort = (field: string) => {
    setFilters((prev) => {
      if (prev.orderBy === field) {
        const nextDirection = prev.orderType === "ASC" ? "DESC" : "ASC";
        return { ...prev, orderType: nextDirection };
      }
      return { ...prev, orderBy: field, orderType: "ASC" };
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Títulos</h1>
            <p className="text-muted-foreground">
              Gerencie seus títulos a pagar e receber
            </p>
          </div>
          <Button onClick={() => setOpenForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Título
          </Button>
        </div>

        <Card>
          <CardHeader className="space-y-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <CardTitle>Lista de Títulos</CardTitle>
                <CardDescription>
                  Visualize e gerencie todos os seus títulos financeiros
                </CardDescription>
              </div>
            </div>
            <div className="space-y-3">
              <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-4">
                <div className="space-y-1">
                  <Label>Status</Label>
                  <Select
                    value={filters.status}
                    onValueChange={(v) => {
                      setFilters((prev) => ({ ...prev, status: v }));
                      setPage(1);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pendente</SelectItem>
                      <SelectItem value="partial">Parcial</SelectItem>
                      <SelectItem value="paid">Pago</SelectItem>
                      <SelectItem value="overdue">Atrasado</SelectItem>
                      <SelectItem value="cancelled">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Direção</Label>
                  <Select
                    value={filters.direction}
                    onValueChange={(v) => {
                      setFilters((prev) => ({ ...prev, direction: v }));
                      setPage(1);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="IN">Receber</SelectItem>
                      <SelectItem value="OUT">Pagar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Categoria</Label>
                  <Select
                    value={filters.category_id}
                    onValueChange={(v) => {
                      setFilters((prev) => ({ ...prev, category_id: v }));
                      setPage(1);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todas" />
                    </SelectTrigger>
                    <SelectContent>
                      {masterData?.categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Fornecedor/Cliente</Label>
                  <Select
                    value={filters.supplier_id}
                    onValueChange={(v) => {
                      setFilters((prev) => ({ ...prev, supplier_id: v }));
                      setPage(1);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      {masterData?.suppliers.map((s) => (
                        <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2 space-y-1">
                  <Label>Busca por descrição</Label>
                  <Input
                    placeholder="Digite parte da descrição do título"
                    value={filters.search}
                    onChange={(e) => {
                      setFilters((prev) => ({ ...prev, search: e.target.value }));
                      setPage(1);
                    }}
                  />
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-4">
                <div className="space-y-1">
                  <Label>Forma de pagamento</Label>
                  <Select
                    value={filters.payment_method_id}
                    onValueChange={(v) => {
                      setFilters((prev) => ({ ...prev, payment_method_id: v }));
                      setPage(1);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todas" />
                    </SelectTrigger>
                    <SelectContent>
                      {masterData?.paymentMethods.map((pm) => (
                        <SelectItem key={pm.id} value={pm.id}>{pm.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Conta bancária</Label>
                  <Select
                    value={filters.bank_account_id}
                    onValueChange={(v) => {
                      setFilters((prev) => ({ ...prev, bank_account_id: v }));
                      setPage(1);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todas" />
                    </SelectTrigger>
                    <SelectContent>
                      {masterData?.bankAccounts.map((ba) => (
                        <SelectItem key={ba.id} value={ba.id}>
                          {ba.bank_name} - {ba.account_number}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Emissão de</Label>
                  <Input
                    type="date"
                    value={filters.issue_start}
                    onChange={(e) => {
                      setFilters((prev) => ({ ...prev, issue_start: e.target.value }));
                      setPage(1);
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Emissão até</Label>
                  <Input
                    type="date"
                    value={filters.issue_end}
                    onChange={(e) => {
                      setFilters((prev) => ({ ...prev, issue_end: e.target.value }));
                      setPage(1);
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Vencimento de</Label>
                  <Input
                    type="date"
                    value={filters.due_start}
                    onChange={(e) => {
                      setFilters((prev) => ({ ...prev, due_start: e.target.value }));
                      setPage(1);
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Vencimento até</Label>
                  <Input
                    type="date"
                    value={filters.due_end}
                    onChange={(e) => {
                      setFilters((prev) => ({ ...prev, due_end: e.target.value }));
                      setPage(1);
                    }}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setFilters({
                      status: "",
                      direction: "",
                      search: "",
                      supplier_id: "",
                      category_id: "",
                      payment_method_id: "",
                      bank_account_id: "",
                      issue_start: "",
                      issue_end: "",
                      due_start: "",
                      due_end: "",
                      orderBy: "due_date",
                      orderType: "ASC",
                    });
                    setPage(1);
                  }}
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Limpar filtros
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Carregando títulos...
              </div>
            ) : error ? (
              <div className="text-center py-8 text-destructive">
                Erro ao carregar títulos. Verifique se a API está rodando.
              </div>
            ) : !formattedData.length ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">Nenhum título encontrado</p>
                <Button onClick={() => setOpenForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Criar Primeiro Título
                </Button>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>
                        <Button variant="ghost" size="sm" className="px-0" onClick={() => toggleSort("due_date")}>
                          Vencimento <ArrowUpDown className="h-4 w-4 ml-1" />
                        </Button>
                      </TableHead>
                      <TableHead className="text-right">
                        <Button variant="ghost" size="sm" className="px-0" onClick={() => toggleSort("total_value")}>
                          Valor Total <ArrowUpDown className="h-4 w-4 ml-1" />
                        </Button>
                      </TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead>Fornecedor/Cliente</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formattedData.map((title) => (
                      <TableRow key={title.id}>
                        <TableCell className="font-medium">
                          {title.description || "Sem descrição"}
                        </TableCell>
                        <TableCell>
                          <span className={title.direction === "IN" ? "text-paid" : "text-overdue"}>
                            {getDirectionLabel(title.direction)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={title.status} />
                        </TableCell>
                        <TableCell>{formatDate(title.due_date)}</TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(title.total_value)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {title.category?.name || "-"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {title.supplier?.name || "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/titles/${title.id}`)}
                          >
                            Ver Detalhes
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
                  Página {page} de {data.total_page} ({data.total} títulos)
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                  >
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

      <Dialog open={openForm} onOpenChange={setOpenForm}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Novo título</DialogTitle>
            <DialogDescription>
              Informe os dados do título e distribua o valor nas parcelas (a soma deve ser igual ao total).
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 mt-2">
            <div className="space-y-2">
              <Label>Direção</Label>
              <Select
                value={form.direction}
                onValueChange={(v) => setForm((prev) => ({ ...prev, direction: v }))}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="IN">Receber (IN)</SelectItem>
                  <SelectItem value="OUT">Pagar (OUT)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Valor total</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.total_value}
                onChange={(e) => setForm((prev) => ({ ...prev, total_value: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Data de emissão</Label>
              <Input
                type="date"
                value={form.issue_date}
                onChange={(e) => setForm((prev) => ({ ...prev, issue_date: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Data de vencimento</Label>
              <Input
                type="date"
                value={form.due_date}
                onChange={(e) => setForm((prev) => ({ ...prev, due_date: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select
                value={form.category_id}
                onValueChange={(v) => setForm((prev) => ({ ...prev, category_id: v }))}
              >
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {masterData?.categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Fornecedor/Cliente</Label>
              <Select
                value={form.supplier_id}
                onValueChange={(v) => setForm((prev) => ({ ...prev, supplier_id: v }))}
              >
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {masterData?.suppliers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Forma de pagamento</Label>
              <Select
                value={form.payment_method_id}
                onValueChange={(v) => setForm((prev) => ({ ...prev, payment_method_id: v }))}
              >
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {masterData?.paymentMethods.map((pm) => (
                    <SelectItem key={pm.id} value={pm.id}>{pm.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Conta bancária</Label>
              <Select
                value={form.bank_account_id}
                onValueChange={(v) => setForm((prev) => ({ ...prev, bank_account_id: v }))}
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
            <div className="col-span-2 space-y-2">
              <Label>Descrição</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Ex: Aluguel, prestação de serviço..."
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Observação</Label>
              <Textarea
                value={form.observation}
                onChange={(e) => setForm((prev) => ({ ...prev, observation: e.target.value }))}
                placeholder="Notas adicionais"
              />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between">
              <Label className="font-semibold">Parcelas</Label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setInstallments((prev) => [...prev, { due_date: "", value: "" }])}
              >
                <Plus className="mr-1 h-4 w-4" /> Adicionar parcela
              </Button>
            </div>
            <div className="space-y-3">
              {installments.map((inst, idx) => (
                <div className="grid grid-cols-3 gap-3 items-end" key={idx}>
                  <div className="space-y-1">
                    <Label>Vencimento</Label>
                    <Input
                      type="date"
                      value={inst.due_date}
                      onChange={(e) =>
                        setInstallments((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, due_date: e.target.value } : p)),
                        )
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Valor</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={inst.value}
                      onChange={(e) =>
                        setInstallments((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, value: e.target.value } : p)),
                        )
                      }
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={installments.length === 1}
                      onClick={() =>
                        setInstallments((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      Remover
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter className="mt-4">
            <div className="mr-auto text-sm text-muted-foreground">
              Soma das parcelas:{" "}
              {formatCurrency(
                installments.reduce((sum, i) => sum + parseFloat(i.value || "0"), 0),
              )}
            </div>
            <Button variant="outline" onClick={() => setOpenForm(false)}>
              Cancelar
            </Button>
            <Button onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
              {createMutation.isPending ? "Salvando..." : "Criar título"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
