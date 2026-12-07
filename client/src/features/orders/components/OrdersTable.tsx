import type { Order } from "@/features/orders/types/order.types";

interface OrdersTableProps {
  orders: Order[];
}

export default function OrdersTable({
  orders,
}: OrdersTableProps) {
  return (
    <table>
      <thead>
        <tr>
          <th>Order No.</th>
          <th>Customer</th>
          <th>Pickup</th>
          <th>Delivery</th>
          <th>Status</th>
        </tr>
      </thead>

      <tbody>
        {orders.map((order) => (
          <tr key={order.id}>
            <td>{order.orderNumber}</td>
            <td>{order.customerName}</td>
            <td>{order.pickupAddress}</td>
            <td>{order.deliveryAddress}</td>
            <td>{order.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}