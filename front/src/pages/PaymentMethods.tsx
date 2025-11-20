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
import { PaginatedResponse, PaymentMethod } from "@/types/api";

type FormState = {
  name: string;
};

export default function PaymentMethods() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [openForm, setOpenForm] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [editing, setEditing] = useState<PaymentMethod | null>(null);
  const [toDelete, setToDelete] = useState<PaymentMethod | null>(null);
  const [form, setForm] = useState<FormState>({ name: "" });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["payment-methods", page],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<PaymentMethod>>("/payment_methods", {
        params: { page, per_page: 10 },
      });
      return data;
    },
  });

  const resetForm = () => setForm({ name: "" });

  const openForCreate = () => {
    setEditing(null);
    resetForm();
    setOpenForm(true);
  };

  const openForEdit = (item: PaymentMethod) => {
    setEditing(item);
    setForm({ name: item.name });
    setOpenForm(true);
  };

  const createMutation = useMutation({
    mutationFn: () => api.post("/payment_methods", form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
      toast({ title: "Forma de pagamento criada" });
      setOpenForm(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao criar",
        description: error.response?.data?.message || "Verifique os dados e tente novamente",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: () => api.put(`/payment_methods/${editing?.id}`, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
      toast({ title: "Forma de pagamento atualizada" });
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
    mutationFn: () => api.delete(`/payment_methods/${toDelete?.id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
      toast({ title: "Forma de pagamento removida" });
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
            <h1 className="text-3xl font-bold">Formas de Pagamento</h1>
            <p className="text-muted-foreground">Configurar as formas usadas em títulos e pagamentos</p>
          </div>
          <Button onClick={openForCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Nova Forma
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista</CardTitle>
            <CardDescription>Formas de pagamento cadastradas</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-8 text-center text-muted-foreground">Carregando...</div>
            ) : isError ? (
              <div className="py-8 text-center text-destructive">Erro ao carregar</div>
            ) : !formattedData.length ? (
              <div className="py-12 text-center">
                <p className="text-muted-foreground mb-4">Nenhuma forma cadastrada.</p>
                <Button onClick={openForCreate}>
                  <Plus className="mr-2 h-4 w-4" />
                  Criar forma
                </Button>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Criada em</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formattedData.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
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
                  Página {page} de {data.total_page} ({data.total} formas)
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
            <DialogTitle>{editing ? "Editar forma de pagamento" : "Nova forma de pagamento"}</DialogTitle>
            <DialogDescription>
              {editing ? "Atualize os dados da forma" : "Informe o nome da forma de pagamento"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                placeholder="PIX, TED, Boleto..."
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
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
              {editing ? "Salvar alterações" : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={openDelete} onOpenChange={setOpenDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover forma de pagamento?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Verifique vínculos com pagamentos ou títulos.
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
