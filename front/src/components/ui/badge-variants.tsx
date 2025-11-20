import { Badge } from "@/components/ui/badge";
import { TitleStatus, InstallmentStatus, PaymentStatus } from "@/types/api";

interface StatusBadgeProps {
  status: TitleStatus | InstallmentStatus | PaymentStatus;
}

const statusConfig = {
  pending: { label: "Pendente", variant: "outline" as const, className: "border-pending text-pending" },
  partial: { label: "Parcial", variant: "outline" as const, className: "border-partial text-partial" },
  paid: { label: "Pago", variant: "outline" as const, className: "border-paid text-paid" },
  cancelled: { label: "Cancelado", variant: "outline" as const, className: "border-muted-foreground text-muted-foreground" },
  overdue: { label: "Vencido", variant: "outline" as const, className: "border-overdue text-overdue" },
  registered: { label: "Registrado", variant: "outline" as const, className: "border-warning text-warning" },
  conciled: { label: "Conciliado", variant: "outline" as const, className: "border-paid text-paid" },
  voided: { label: "Estornado", variant: "outline" as const, className: "border-destructive text-destructive" },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status as keyof typeof statusConfig];
  
  if (!config) return null;

  return (
    <Badge variant={config.variant} className={config.className}>
      {config.label}
    </Badge>
  );
}
