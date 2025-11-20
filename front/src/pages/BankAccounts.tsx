import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { api } from "@/lib/api";
import { BankAccount, PaginatedResponse } from "@/types/api";

type FormState = {
  bank_name: string;
  bank_code: string;
  branch_number: string;
  account_number: string;
};

export default function BankAccounts() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [openForm, setOpenForm] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [editing, setEditing] = useState<BankAccount | null>(null);
  const [toDelete, setToDelete] = useState<BankAccount | null>(null);
  const [form, setForm] = useState<FormState>({
    bank_name: "",
    bank_code: "",
    branch_number: "",
    account_number: "",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["bank-accounts", page],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<BankAccount>>("/bank_accounts", {
        params: { page, per_page: 10 },
      });
      return data;
    },
  });

  const resetForm = () =>
    setForm({ bank_name: "", bank_code: "", branch_number: "", account_number: "" });

  const openForCreate = () => {
    setEditing(null);
    resetForm();
    setOpenForm(true);
  };

  const openForEdit = (item: BankAccount) => {
    setEditing(item);
    setForm({
      bank_name: item.bank_name,
      bank_code: item.bank_code,
      branch_number: item.branch_number,
      account_number: item.account_number,
    });
    setOpenForm(true);
  };

  const createMutation = useMutation({
    mutationFn: () => api.post("/bank_accounts", form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bank-accounts"] });
      toast({ title: "Conta bancária criada com sucesso" });
      setOpenForm(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao criar conta",
        description: error.response?.data?.message || "Verifique os dados e tente novamente",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: () => api.put(`/bank_accounts/${editing?.id}`, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bank-accounts"] });
      toast({ title: "Conta bancária atualizada" });
      setOpenForm(false);
      setEditing(null);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao atualizar",
        description: error.response?.data?.message || "Verifique os dados e tente novamente",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/bank_accounts/${toDelete?.id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bank-accounts"] });
      toast({ title: "Conta removida" });
      setOpenDelete(false);
      setToDelete(null);
    },
    onError: (error: any) => {
      toast({
        title: "Não foi possível remover",
        description: error.response?.data?.message || "Verifique vínculos com pagamentos",
        variant: "destructive",
      });
    },
  });

  const formattedData = useMemo(() => data?.result ?? [], [data]);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Contas Bancárias</h1>
            <p className="text-muted-foreground">Cadastre contas de origem/destino de pagamentos</p>
          </div>
          <Button onClick={openForCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Nova Conta
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Contas</CardTitle>
            <CardDescription>Contas utilizadas em pagamentos e recebimentos</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-8 text-center text-muted-foreground">Carregando...</div>
            ) : isError ? (
              <div className="py-8 text-center text-destructive">Erro ao carregar contas.</div>
            ) : !formattedData.length ? (
              <div className="py-12 text-center">
                <p className="text-muted-foreground mb-4">Nenhuma conta cadastrada.</p>
                <Button onClick={openForCreate}>
                  <Plus className="mr-2 h-4 w-4" />
                  Criar conta
                </Button>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Banco</TableHead>
                      <TableHead>Código</TableHead>
                      <TableHead>Agência</TableHead>
                      <TableHead>Conta</TableHead>
                      <TableHead>Criada em</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formattedData.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.bank_name}</TableCell>
                        <TableCell>{item.bank_code}</TableCell>
                        <TableCell>{item.branch_number}</TableCell>
                        <TableCell>{item.account_number}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(item.created_at), "dd/MM/yyyy", { locale: ptBR })}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button variant="outline" size="sm" onClick={() => openForEdit(item)}>
                            <Pencil className="mr-1 h-4 w-4" />
                            Editar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive"
                            onClick={() => {
                              setToDelete(item);
                              setOpenDelete(true);
                            }}
                          >
                            <Trash2 className="mr-1 h-4 w-4" />
                            Excluir
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {data && data.total_page > 1 && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Página {page} de {data.total_page} ({data.total} contas)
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Editar conta" : "Nova conta bancária"}</DialogTitle>
            <DialogDescription>
              {editing ? "Atualize os dados da conta" : "Preencha os dados para criar a conta"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bank_name">Banco</Label>
                <Input
                  id="bank_name"
                  value={form.bank_name}
                  onChange={(e) => setForm((prev) => ({ ...prev, bank_name: e.target.value }))}
                  placeholder="Banco Demo"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bank_code">Código</Label>
                <Input
                  id="bank_code"
                  value={form.bank_code}
                  onChange={(e) => setForm((prev) => ({ ...prev, bank_code: e.target.value }))}
                  placeholder="000"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="branch_number">Agência</Label>
                <Input
                  id="branch_number"
                  value={form.branch_number}
                  onChange={(e) => setForm((prev) => ({ ...prev, branch_number: e.target.value }))}
                  placeholder="1234"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="account_number">Conta</Label>
                <Input
                  id="account_number"
                  value={form.account_number}
                  onChange={(e) => setForm((prev) => ({ ...prev, account_number: e.target.value }))}
                  placeholder="56789-0"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setOpenForm(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => (editing ? updateMutation.mutate() : createMutation.mutate())}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {editing ? "Salvar alterações" : "Criar conta"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={openDelete} onOpenChange={setOpenDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover conta?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Verifique se não está vinculada a pagamentos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setOpenDelete(false)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
