import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { api } from "@/lib/api";
import {
  BankAccount,
  Category,
  Document,
  PaginatedResponse,
  Payment,
  PaymentMethod,
  Supplier,
  Title,
  TitleInstallment,
} from "@/types/api";
import { ArrowLeft, FileDown, Plus, Trash2 } from "lucide-react";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

const formatDate = (date?: string | null) =>
  date ? format(new Date(date), "dd/MM/yyyy", { locale: ptBR }) : "-";

export default function TitleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // master data
  const { data: masterData } = useQuery({
    queryKey: ["title-master"],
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

  const categoryLabel = (id?: string | null) =>
    masterData?.categories.find((c) => c.id === id)?.name || "-";
  const supplierLabel = (id?: string | null) =>
    masterData?.suppliers.find((s) => s.id === id)?.name || "-";
  const paymentMethodLabel = (id?: string | null) =>
    masterData?.paymentMethods.find((pm) => pm.id === id)?.name || "-";
  const bankAccountLabel = (id?: string | null) => {
    const found = masterData?.bankAccounts.find((b) => b.id === id);
    return found ? `${found.bank_name} - ${found.account_number}` : "-";
  };

  // title
  const { data: title, isLoading: loadingTitle } = useQuery({
    queryKey: ["title", id],
    enabled: !!id,
    queryFn: async () => {
      const { data } = await api.get<Title>(`/titles/${id}`);
      return data;
    },
  });

  // installments
  const { data: installments = [], isLoading: loadingInst } = useQuery({
    queryKey: ["title-installments", id],
    enabled: !!id,
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<TitleInstallment>>(
        "/title_installmentes",
        {
          params: {
            filterBy: "title_id",
            filterType: "eq",
            filterValue: id,
            per_page: 200,
          },
        },
      );
      return data.result;
    },
  });

  const installmentIds = useMemo(() => installments.map((i) => i.id), [installments]);

  // payments
  const { data: payments = [], isLoading: loadingPayments } = useQuery({
    queryKey: ["payments", installmentIds.join(",")],
    enabled: installmentIds.length > 0,
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Payment>>("/payments", {
        params: {
          filterBy: "title_installment_id",
          filterType: "in",
          filterValue: installmentIds.join("|"),
          per_page: 500,
        },
      });
      return data.result;
    },
  });

  // documents
  const { data: documents = [], isLoading: loadingDocuments } = useQuery({
    queryKey: ["documents", installmentIds.join(",")],
    enabled: installmentIds.length > 0,
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<Document>>("/documents", {
        params: {
          filterBy: "title_installment_id",
          filterType: "in",
          filterValue: installmentIds.join("|"),
          per_page: 500,
        },
      });
      return data.result;
    },
  });

  // form for edit title
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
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

  const openEdit = () => {
    if (!title) return;
    setEditForm({
      total_value: String(title.total_value ?? ""),
      issue_date: title.issue_date || "",
      due_date: title.due_date || "",
      category_id: title.category_id || "",
      supplier_id: title.supplier_id || "",
      payment_method_id: title.payment_method_id || "",
      bank_account_id: title.bank_account_id || "",
      description: title.description || "",
      observation: title.observation || "",
    });
    setEditOpen(true);
  };

  const updateTitleMutation = useMutation({
    mutationFn: async () => {
      await api.put(`/titles/${id}`, {
        total_value: parseFloat(editForm.total_value || "0"),
        issue_date: editForm.issue_date || undefined,
        due_date: editForm.due_date || undefined,
        category_id: editForm.category_id || undefined,
        supplier_id: editForm.supplier_id || undefined,
        payment_method_id: editForm.payment_method_id || undefined,
        bank_account_id: editForm.bank_account_id || undefined,
        description: editForm.description || undefined,
        observation: editForm.observation || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["title", id] });
      toast({ title: "Título atualizado" });
      setEditOpen(false);
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao atualizar título",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });

  const deleteTitleMutation = useMutation({
    mutationFn: () => api.delete(`/titles/${id}`),
    onSuccess: () => {
      toast({ title: "Título removido" });
      navigate("/titles");
    },
    onError: (err: any) => {
      toast({
        title: "Não foi possível remover",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });

  // Installment edit
  const [editInst, setEditInst] = useState<TitleInstallment | null>(null);
  const [editInstForm, setEditInstForm] = useState({ due_date: "", value: "" });
  const [newInstForm, setNewInstForm] = useState({ due_date: "", value: "" });
  const updateInstMutation = useMutation({
    mutationFn: async () => {
      if (!editInst) return;
      await api.put(`/title_installmentes/${editInst.id}`, {
        due_date: editInstForm.due_date || undefined,
        value: editInstForm.value ? parseFloat(editInstForm.value) : undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["title-installments", id] });
      queryClient.invalidateQueries({ queryKey: ["title", id] });
      toast({ title: "Parcela atualizada" });
      setEditInst(null);
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao atualizar parcela",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });
  const createInstMutation = useMutation({
    mutationFn: async () => {
      if (!id) throw new Error("Título não encontrado");
      if (!newInstForm.due_date || !newInstForm.value) {
        throw new Error("Preencha vencimento e valor");
      }
      const numericValue = parseFloat(newInstForm.value);
      if (!Number.isFinite(numericValue) || numericValue <= 0) {
        throw new Error("Valor da parcela deve ser maior que zero");
      }
      await api.post("/title_installmentes", {
        title_id: id,
        due_date: newInstForm.due_date,
        value: numericValue,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["title-installments", id] });
      queryClient.invalidateQueries({ queryKey: ["title", id] });
      toast({ title: "Parcela adicionada" });
      setNewInstForm({ due_date: "", value: "" });
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao adicionar parcela",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });
  const deleteInstMutation = useMutation({
    mutationFn: (instId: string) => api.delete(`/title_installmentes/${instId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["title-installments", id] });
      queryClient.invalidateQueries({ queryKey: ["title", id] });
      toast({ title: "Parcela removida" });
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao remover parcela",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });

  // Payment create/edit
  const [paymentModal, setPaymentModal] = useState<{ installmentId: string; payment?: Payment } | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    value: "",
    paid_at: "",
    sender_bank_account_id: "",
    receiver_bank_account_id: "",
    payment_method_id: "",
    note: "",
  });

  const openPaymentModal = (installmentId: string, payment?: Payment) => {
    setPaymentModal({ installmentId, payment });
    setPaymentForm({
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
      if (!paymentModal) return;
      if (paymentModal.payment) {
        await api.put(`/payments/${paymentModal.payment.id}`, {
          value: parseFloat(paymentForm.value || "0"),
          paid_at: paymentForm.paid_at,
          sender_bank_account_id: paymentForm.sender_bank_account_id,
          receiver_bank_account_id: paymentForm.receiver_bank_account_id,
          payment_method_id: paymentForm.payment_method_id,
          note: paymentForm.note || undefined,
        });
      } else {
        await api.post("/payments", {
          title_installment_id: paymentModal.installmentId,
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
      queryClient.invalidateQueries({ queryKey: ["payments", installmentIds.join(",")] });
      queryClient.invalidateQueries({ queryKey: ["title-installments", id] });
      queryClient.invalidateQueries({ queryKey: ["title", id] });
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

  const deletePaymentMutation = useMutation({
    mutationFn: (paymentId: string) => api.delete(`/payments/${paymentId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments", installmentIds.join(",")] });
      queryClient.invalidateQueries({ queryKey: ["title-installments", id] });
      queryClient.invalidateQueries({ queryKey: ["title", id] });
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
    mutationFn: (paymentId: string) => api.post(`/payments/${paymentId}/conciliate`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments", installmentIds.join(",")] });
      queryClient.invalidateQueries({ queryKey: ["title-installments", id] });
      queryClient.invalidateQueries({ queryKey: ["title", id] });
      toast({ title: "Pagamento conciliado" });
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao conciliar",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });

  const voidMutation = useMutation({
    mutationFn: (paymentId: string) => api.post(`/payments/${paymentId}/void`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments", installmentIds.join(",")] });
      queryClient.invalidateQueries({ queryKey: ["title-installments", id] });
      queryClient.invalidateQueries({ queryKey: ["title", id] });
      toast({ title: "Pagamento estornado" });
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao estornar",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });

  // Documents
  const [docInstId, setDocInstId] = useState<string | null>(null);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [editDoc, setEditDoc] = useState<Document | null>(null);
  const [editDocForm, setEditDocForm] = useState<{ title_installment_id: string; file: File | null }>({
    title_installment_id: "",
    file: null,
  });
  const handleDownload = async (doc: Document) => {
    try {
      const res = await api.get(`/documents/${doc.id}/download`, { responseType: "blob" });
      const url = window.URL.createObjectURL(res.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = doc.original_name;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      toast({
        title: "Erro ao baixar anexo",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    }
  };
  const uploadDocMutation = useMutation({
    mutationFn: async () => {
      if (!docInstId || !docFile) throw new Error("Selecione uma parcela e um arquivo");
      const formData = new FormData();
      formData.append("title_installment_id", docInstId);
      formData.append("file", docFile);
      await api.post("/documents", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents", installmentIds.join(",")] });
      toast({ title: "Anexo enviado" });
      setDocFile(null);
      setDocInstId(null);
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao enviar anexo",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });
  const updateDocMutation = useMutation({
    mutationFn: async () => {
      if (!editDoc) return;
      const formData = new FormData();
      if (editDocForm.title_installment_id) {
        formData.append("title_installment_id", editDocForm.title_installment_id);
      }
      if (editDocForm.file) {
        formData.append("file", editDocForm.file);
      }
      await api.put(`/documents/${editDoc.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents", installmentIds.join(",")] });
      toast({ title: "Anexo atualizado" });
      setEditDoc(null);
      setEditDocForm({ title_installment_id: "", file: null });
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao atualizar anexo",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });
  const deleteDocMutation = useMutation({
    mutationFn: (docId: string) => api.delete(`/documents/${docId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents", installmentIds.join(",")] });
      toast({ title: "Anexo removido" });
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao remover anexo",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });

  const documentsByInstallment = useMemo(() => {
    const map: Record<string, Document[]> = {};
    documents.forEach((d) => {
      map[d.title_installment_id] = map[d.title_installment_id] || [];
      map[d.title_installment_id].push(d);
    });
    return map;
  }, [documents]);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Voltar
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Detalhe do Título</h1>
              <p className="text-muted-foreground">Resumo, parcelas, pagamentos e anexos</p>
            </div>
          </div>
          <div className="space-x-2">
            <Button variant="outline" onClick={openEdit}>Editar Título</Button>
            <Button
              variant="destructive"
              onClick={() => deleteTitleMutation.mutate()}
              disabled={deleteTitleMutation.isPending}
            >
              Excluir Título
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{title?.description || "Sem descrição"}</CardTitle>
                <CardDescription>ID: {id}</CardDescription>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline">{title?.direction === "IN" ? "Receber" : "Pagar"}</Badge>
                <Badge>{title?.status}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Valor total</p>
              <p className="text-lg font-semibold">{formatCurrency(title?.total_value || 0)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Valor pago</p>
              <p className="text-lg font-semibold">
                {formatCurrency(
                  installments.reduce((sum, inst) => sum + Number(inst.paid_value || 0), 0),
                )}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Emissão</p>
              <p className="text-lg font-semibold">{formatDate(title?.issue_date)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Vencimento</p>
              <p className="text-lg font-semibold">{formatDate(title?.due_date)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Categoria</p>
              <p className="text-lg font-semibold">{categoryLabel(title?.category_id)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Fornecedor/Cliente</p>
              <p className="text-lg font-semibold">{supplierLabel(title?.supplier_id)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Forma de pagamento</p>
              <p className="text-lg font-semibold">{paymentMethodLabel(title?.payment_method_id)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Conta bancária</p>
              <p className="text-lg font-semibold">{bankAccountLabel(title?.bank_account_id)}</p>
            </div>
            <div className="col-span-2">
              <p className="text-sm text-muted-foreground">Observação</p>
              <p className="text-lg">{title?.observation || "-"}</p>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="installments">
          <TabsList>
            <TabsTrigger value="installments">Parcelas</TabsTrigger>
            <TabsTrigger value="payments">Pagamentos</TabsTrigger>
            <TabsTrigger value="documents">Anexos</TabsTrigger>
          </TabsList>

          <TabsContent value="installments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Parcelas</CardTitle>
                <CardDescription>Editar vencimento/valor de parcelas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 items-end">
                  <div className="space-y-1">
                    <Label>Vencimento</Label>
                    <Input
                      type="date"
                      value={newInstForm.due_date}
                      onChange={(e) => setNewInstForm((prev) => ({ ...prev, due_date: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Valor</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={newInstForm.value}
                      onChange={(e) => setNewInstForm((prev) => ({ ...prev, value: e.target.value }))}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => createInstMutation.mutate()} disabled={createInstMutation.isPending}>
                      <Plus className="h-4 w-4 mr-1" /> Adicionar parcela
                    </Button>
                  </div>
                </div>
                {loadingInst || loadingTitle ? (
                  <div className="py-8 text-center text-muted-foreground">Carregando...</div>
                ) : !installments.length ? (
                  <div className="py-8 text-center text-muted-foreground">Nenhuma parcela</div>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Vencimento</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                          <TableHead className="text-right">Pago</TableHead>
                          <TableHead>Pago em</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {installments.map((inst) => (
                          <TableRow key={inst.id}>
                            <TableCell>{formatDate(inst.due_date)}</TableCell>
                            <TableCell>{inst.status}</TableCell>
                            <TableCell className="text-right">{formatCurrency(inst.value)}</TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(Number(inst.paid_value || 0))}
                            </TableCell>
                            <TableCell>{formatDate(inst.paid_at)}</TableCell>
                            <TableCell className="text-right space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setEditInst(inst);
                                  setEditInstForm({
                                    due_date: inst.due_date?.substring(0, 10) || "",
                                    value: String(inst.value),
                                  });
                                }}
                              >
                                Editar
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openPaymentModal(inst.id)}
                              >
                                Registrar pagamento
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  if (window.confirm("Remover parcela? Pagamentos vinculados impedem exclusão.")) {
                                    deleteInstMutation.mutate(inst.id);
                                  }
                                }}
                              >
                                Excluir
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Pagamentos</CardTitle>
                <CardDescription>Conciliar/estornar ou editar pagamentos</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingPayments ? (
                  <div className="py-8 text-center text-muted-foreground">Carregando...</div>
                ) : !payments.length ? (
                  <div className="py-8 text-center text-muted-foreground">Nenhum pagamento</div>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Parcela</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Pago em</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                          <TableHead>Conta origem</TableHead>
                          <TableHead>Conta destino</TableHead>
                          <TableHead>Forma</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {payments.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell className="text-muted-foreground">
                              {p.title_installment_id.substring(0, 8)}...
                            </TableCell>
                            <TableCell>{p.status}</TableCell>
                            <TableCell>{formatDate(p.paid_at)}</TableCell>
                            <TableCell className="text-right">{formatCurrency(p.value)}</TableCell>
                            <TableCell>{bankAccountLabel(p.sender_bank_account_id)}</TableCell>
                            <TableCell>{bankAccountLabel(p.receiver_bank_account_id)}</TableCell>
                            <TableCell>{paymentMethodLabel(p.payment_method_id)}</TableCell>
                            <TableCell className="text-right space-x-2">
                              {p.status === "registered" && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      conciliateMutation.mutate(p.id)
                                    }
                                  >
                                    Conciliar
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      voidMutation.mutate(p.id)
                                    }
                                  >
                                    Estornar
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                      openPaymentModal(p.title_installment_id, p)
                                    }
                                  >
                                    Editar
                                  </Button>
                                </>
                              )}
                              {p.status === "conciled" && (
                                <Badge variant="outline">Conciliado</Badge>
                              )}
                              {p.status === "voided" && (
                                <Badge variant="destructive">Estornado</Badge>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  if (window.confirm("Deseja remover este pagamento?")) {
                                    deletePaymentMutation.mutate(p.id);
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
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Anexos</CardTitle>
                <CardDescription>Enviar comprovantes por parcela</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-end gap-3">
                  <div className="flex-1 space-y-2">
                    <Label>Parcela</Label>
                    <Select
                      value={docInstId || ""}
                      onValueChange={(v) => setDocInstId(v)}
                    >
                      <SelectTrigger><SelectValue placeholder="Selecione a parcela" /></SelectTrigger>
                      <SelectContent>
                        {installments.map((inst) => (
                          <SelectItem key={inst.id} value={inst.id}>
                            {formatDate(inst.due_date)} — {formatCurrency(inst.value)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label>Arquivo</Label>
                    <Input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setDocFile(e.target.files?.[0] || null)} />
                  </div>
                  <Button onClick={() => uploadDocMutation.mutate()} disabled={uploadDocMutation.isPending}>
                    Enviar
                  </Button>
                </div>
                {loadingDocuments ? (
                  <div className="py-8 text-center text-muted-foreground">Carregando...</div>
                ) : (
                  <div className="space-y-3">
                    {installments.map((inst) => (
                      <div key={inst.id} className="border rounded p-3">
                        <div className="flex items-center justify-between">
                          <div className="font-medium">
                            Parcela {formatDate(inst.due_date)} — {formatCurrency(inst.value)}
                          </div>
                        </div>
                        <div className="mt-2 space-y-1">
                          {(documentsByInstallment[inst.id] || []).map((doc) => (
                            <div
                              key={doc.id}
                              className="flex items-center justify-between border rounded px-3 py-1"
                            >
                              <span>{doc.original_name}</span>
                              <div className="space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDownload(doc)}
                                >
                                  <FileDown className="h-4 w-4 mr-1" />
                                  Baixar
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setEditDoc(doc);
                                    setEditDocForm({
                                      title_installment_id: doc.title_installment_id,
                                      file: null,
                                    });
                                  }}
                                >
                                  Atualizar
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    if (window.confirm("Remover anexo desta parcela?")) {
                                      deleteDocMutation.mutate(doc.id);
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          ))}
                          {!documentsByInstallment[inst.id]?.length && (
                            <p className="text-sm text-muted-foreground">Nenhum anexo.</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Title modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Editar título</DialogTitle>
            <DialogDescription>Atualize dados básicos do título</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Valor total</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={editForm.total_value}
                onChange={(e) => setEditForm((prev) => ({ ...prev, total_value: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Emissão</Label>
              <Input
                type="date"
                value={editForm.issue_date}
                onChange={(e) => setEditForm((prev) => ({ ...prev, issue_date: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Vencimento</Label>
              <Input
                type="date"
                value={editForm.due_date}
                onChange={(e) => setEditForm((prev) => ({ ...prev, due_date: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select
                value={editForm.category_id}
                onValueChange={(v) => setEditForm((prev) => ({ ...prev, category_id: v }))}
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
                value={editForm.supplier_id}
                onValueChange={(v) => setEditForm((prev) => ({ ...prev, supplier_id: v }))}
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
                value={editForm.payment_method_id}
                onValueChange={(v) => setEditForm((prev) => ({ ...prev, payment_method_id: v }))}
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
                value={editForm.bank_account_id}
                onValueChange={(v) => setEditForm((prev) => ({ ...prev, bank_account_id: v }))}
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
                value={editForm.description}
                onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Observação</Label>
              <Textarea
                value={editForm.observation}
                onChange={(e) => setEditForm((prev) => ({ ...prev, observation: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancelar</Button>
            <Button onClick={() => updateTitleMutation.mutate()} disabled={updateTitleMutation.isPending}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit installment modal */}
      <Dialog open={!!editInst} onOpenChange={(open) => !open && setEditInst(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar parcela</DialogTitle>
            <DialogDescription>Atualize vencimento e valor</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Vencimento</Label>
              <Input
                type="date"
                value={editInstForm.due_date}
                onChange={(e) => setEditInstForm((prev) => ({ ...prev, due_date: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <Label>Valor</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={editInstForm.value}
                onChange={(e) => setEditInstForm((prev) => ({ ...prev, value: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setEditInst(null)}>Cancelar</Button>
            <Button onClick={() => updateInstMutation.mutate()} disabled={updateInstMutation.isPending}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment modal */}
      <Dialog open={!!paymentModal} onOpenChange={(open) => !open && setPaymentModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{paymentModal?.payment ? "Editar pagamento" : "Registrar pagamento"}</DialogTitle>
            <DialogDescription>Informe os dados do pagamento</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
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
              <Label>Data de pagamento</Label>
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
              <Label>Nota (opcional)</Label>
              <Textarea
                value={paymentForm.note}
                onChange={(e) => setPaymentForm((prev) => ({ ...prev, note: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setPaymentModal(null)}>Cancelar</Button>
            <Button onClick={() => paymentMutation.mutate()} disabled={paymentMutation.isPending}>
              {paymentModal?.payment ? "Salvar" : "Registrar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit document modal */}
      <Dialog open={!!editDoc} onOpenChange={(open) => !open && setEditDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Atualizar anexo</DialogTitle>
            <DialogDescription>Troque o arquivo ou mova para outra parcela</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <div className="space-y-1">
              <Label>Parcela</Label>
              <Select
                value={editDocForm.title_installment_id}
                onValueChange={(v) =>
                  setEditDocForm((prev) => ({ ...prev, title_installment_id: v }))
                }
              >
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {installments.map((inst) => (
                    <SelectItem key={inst.id} value={inst.id}>
                      {formatDate(inst.due_date)} — {formatCurrency(inst.value)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Novo arquivo (opcional)</Label>
              <Input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) =>
                  setEditDocForm((prev) => ({ ...prev, file: e.target.files?.[0] || null }))
                }
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setEditDoc(null)}>Cancelar</Button>
            <Button onClick={() => updateDocMutation.mutate()} disabled={updateDocMutation.isPending}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete title confirm */}
      <AlertDialog open={deleteTitleMutation.isPending}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Removendo título...</AlertDialogTitle>
            <AlertDialogDescription>Aguarde a conclusão.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled>Cancelar</AlertDialogCancel>
            <AlertDialogAction disabled>Processando</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
