type StatusBadgeProps = {
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
};

const labels = {
  PENDING: "待确认",
  CONFIRMED: "已确认",
  CANCELLED: "已取消",
};

const classes = {
  PENDING: "badge badge-pending",
  CONFIRMED: "badge badge-confirmed",
  CANCELLED: "badge badge-cancelled",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={classes[status]}>{labels[status]}</span>;
}
