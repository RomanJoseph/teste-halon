import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { api } from "@/lib/api";
import { Document, PaginatedResponse, TitleInstallment } from "@/types/api";
import { ArrowUpDown, FileDown, Plus, Trash2 } from "lucide-react";

const formatDate = (date?: string | null) =>
  date ? format(new Date(date), "dd/MM/yyyy", { locale: ptBR }) : "-";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

const formatSize = (bytes: number) => {
  if (!bytes && bytes !== 0) return "-";
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), sizes.length - 1);
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(1)} ${sizes[i]}`;
};

export default function Documents() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: "",
    created_start: "",
    created_end: "",
    orderBy: "created_at",
    orderType: "DESC" as "ASC" | "DESC",
  });
  const [newDoc, setNewDoc] = useState<{ installmentId: string; file: File | null }>({
    installmentId: "",
    file: null,
  });
  const [editDoc, setEditDoc] = useState<Document | null>(null);
  const [editForm, setEditForm] = useState<{ installmentId: string; file: File | null }>({
    installmentId: "",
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

  const { data, isLoading, error } = useQuery({
    queryKey: ["documents", page, filters],
    queryFn: async () => {
      const params: Record<string, string | number | undefined> = { page, per_page: 20 };
      const filterBy: string[] = [];
      const filterType: string[] = [];
      const filterValue: string[] = [];
      if (filters.search) {
        filterBy.push("title_installment_id");
        filterType.push("like");
        filterValue.push(filters.search);
      }
      if (filters.created_start) {
        filterBy.push("created_at");
        filterType.push("ge");
        filterValue.push(filters.created_start);
      }
      if (filters.created_end) {
        filterBy.push("created_at");
        filterType.push("le");
        filterValue.push(filters.created_end);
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
      const { data } = await api.get<PaginatedResponse<Document>>("/documents", { params });
      return data;
    },
  });

  const documents = data?.result ?? [];
  const installmentIds = useMemo(
    () => Array.from(new Set(documents.map((d) => d.title_installment_id))),
    [documents],
  );

  const { data: installments = [] } = useQuery({
    queryKey: ["documents-installments", installmentIds.join("|")],
    enabled: installmentIds.length > 0,
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<TitleInstallment>>("/title_installmentes", {
        params: {
          filterBy: "id",
          filterType: "in",
          filterValue: installmentIds.join("|"),
          per_page: installmentIds.length,
        },
      });
      return data.result;
    },
  });

  const installmentsMap = useMemo(() => {
    const map: Record<string, TitleInstallment> = {};
    installments.forEach((i) => {
      map[i.id] = i;
    });
    return map;
  }, [installments]);

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!newDoc.installmentId || !newDoc.file) {
        throw new Error("Selecione uma parcela e um arquivo.");
      }
      const formData = new FormData();
      formData.append("title_installment_id", newDoc.installmentId);
      formData.append("file", newDoc.file);
      await api.post("/documents", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast({ title: "Anexo enviado" });
      setNewDoc({ installmentId: "", file: null });
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao enviar anexo",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!editDoc) return;
      const formData = new FormData();
      if (editForm.installmentId) {
        formData.append("title_installment_id", editForm.installmentId);
      }
      if (editForm.file) {
        formData.append("file", editForm.file);
      }
      await api.put(`/documents/${editDoc.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast({ title: "Anexo atualizado" });
      setEditDoc(null);
      setEditForm({ installmentId: "", file: null });
    },
    onError: (err: any) => {
      toast({
        title: "Erro ao atualizar anexo",
        description: err?.response?.data?.message || err.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/documents/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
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
            <h1 className="text-3xl font-bold">Anexos</h1>
            <p className="text-muted-foreground">Upload, atualização e download de documentos</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Upload rápido</CardTitle>
            <CardDescription>Envie um novo comprovante vinculado a uma parcela</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div className="space-y-2">
              <Label>Parcela (ID)</Label>
              <Input
                placeholder="UUID da parcela"
                value={newDoc.installmentId}
                onChange={(e) => setNewDoc((prev) => ({ ...prev, installmentId: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Arquivo</Label>
              <Input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setNewDoc((prev) => ({ ...prev, file: e.target.files?.[0] || null }))}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={() => uploadMutation.mutate()} disabled={uploadMutation.isPending}>
                <Plus className="h-4 w-4 mr-2" />
                Enviar
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Filtros</CardTitle>
                <CardDescription>Localize anexos específicos</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => toggleSort("created_at")} className="gap-1">
                Ordenar por data <ArrowUpDown className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label>Buscar por parcela (ID)</Label>
              <Input
                placeholder="UUID ou parte"
                value={filters.search}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, search: e.target.value }));
                  setPage(1);
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>Criado de</Label>
              <Input
                type="date"
                value={filters.created_start}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, created_start: e.target.value }));
                  setPage(1);
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>Criado até</Label>
              <Input
                type="date"
                value={filters.created_end}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, created_end: e.target.value }));
                  setPage(1);
                }}
              />
            </div>
            <div className="md:col-span-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilters({
                    search: "",
                    created_start: "",
                    created_end: "",
                    orderBy: "created_at",
                    orderType: "DESC",
                  });
                  setPage(1);
                }}
              >
                Limpar filtros
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lista de anexos</CardTitle>
            <CardDescription>Download, troca de parcela e exclusão</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-8 text-center text-muted-foreground">Carregando...</div>
            ) : error ? (
              <div className="py-8 text-center text-destructive">
                Erro ao carregar anexos. Confirme a API.
              </div>
            ) : !documents.length ? (
              <div className="py-8 text-center text-muted-foreground">Nenhum anexo encontrado.</div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Arquivo</TableHead>
                      <TableHead>Parcela</TableHead>
                      <TableHead>
                        <Button variant="ghost" size="sm" className="px-0" onClick={() => toggleSort("created_at")}>
                          Criado em <ArrowUpDown className="h-4 w-4 ml-1" />
                        </Button>
                      </TableHead>
                      <TableHead>Tamanho</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents.map((doc) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-medium">{doc.original_name}</TableCell>
                        <TableCell>
                          <div className="text-sm">{doc.title_installment_id.slice(0, 8)}...</div>
                          <div className="text-xs text-muted-foreground">
                            {formatDate(installmentsMap[doc.title_installment_id]?.due_date)} —{" "}
                            {formatCurrency(Number(installmentsMap[doc.title_installment_id]?.value || 0))}
                          </div>
                        </TableCell>
                        <TableCell>{formatDate(doc.created_at)}</TableCell>
                        <TableCell>{formatSize(doc.size)}</TableCell>
                        <TableCell className="text-right space-x-2">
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
                              setEditForm({ installmentId: doc.title_installment_id, file: null });
                            }}
                          >
                            Atualizar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (window.confirm("Remover anexo permanentemente?")) {
                                deleteMutation.mutate(doc.id);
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
                  Página {page} de {data.total_page} ({data.total} anexos)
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

      <Dialog open={!!editDoc} onOpenChange={(open) => !open && setEditDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Atualizar anexo</DialogTitle>
            <DialogDescription>Troque o arquivo ou mova para outra parcela</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Parcela (ID)</Label>
              <Input
                value={editForm.installmentId}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, installmentId: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Novo arquivo (opcional)</Label>
              <Input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, file: e.target.files?.[0] || null }))
                }
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setEditDoc(null)}>Cancelar</Button>
            <Button onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending}>
              Salvar alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
