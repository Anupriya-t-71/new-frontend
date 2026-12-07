import { DataTable } from "@routeiq/ui";
import type { DataTableColumn, DataTablePaginationConfig } from "@routeiq/ui";

import type { PreviewCart } from "@/features/orders-preview/api/ordersPreviewApi";

interface OrdersPreviewTableProps {
  orders: PreviewCart[];
  pagination: DataTablePaginationConfig;
}

const columns: DataTableColumn<PreviewCart>[] = [
  {
    id: "orderNumber",
    header: "Cart / Order No.",
    cell: (cart) => <span className="font-semibold text-foreground">ORD-{cart.id}</span>,
  },
  {
    id: "customer",
    header: "Customer",
    cell: (cart) => `Customer #${cart.userId}`,
  },
  {
    id: "items",
    header: "Items",
    cell: (cart) =>
      cart.products.map((product) => `${product.title} × ${product.quantity}`).join(", "),
    cellClassName: "max-w-64 whitespace-normal",
  },
  {
    id: "total",
    header: "Total",
    cell: (cart) => `$${cart.total.toFixed(2)}`,
  },
  { id: "products", header: "Products", cell: (cart) => cart.totalProducts },
  { id: "quantity", header: "Quantity", cell: (cart) => cart.totalQuantity },
];

export default function OrdersPreviewTable({ orders, pagination }: OrdersPreviewTableProps) {
  return (
    <DataTable
      ariaLabel="Paginated orders preview"
      columns={columns}
      data={orders}
      emptyMessage="No carts found."
      getRowId={(cart) => cart.id}
      pagination={pagination}
    />
  );
}
