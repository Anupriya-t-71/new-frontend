
import { useState } from "react";

import { useGetOrdersQuery } from "@/features/orders/api/ordersApi";
import OrdersTable from "@/features/orders/components/OrdersTable";

export default function OrdersPage() {
  const [page, setPage] = useState(1);
  const limit = 10;

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetOrdersQuery({
    page,
    limit,
  });

  const orders = data?.data ?? [];
  const meta = data?.meta;

  return (
    <section>
      <h1>Orders & Staging</h1>

      {isLoading && <p>Loading orders...</p>}

      {isError && (
        <div role="alert">
          <p>Failed to fetch orders.</p>
          <button onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          {isFetching && <p>Refreshing...</p>}

          <OrdersTable orders={orders} />

          {orders.length === 0 && (
            <p>No orders found.</p>
          )}

          <div>
            <button
              disabled={page === 1 || isFetching}
              onClick={() =>
                setPage((prev) => Math.max(1, prev - 1))
              }
            >
              Previous
            </button>

            <span> Page {page} </span>

            <button
              disabled={!meta?.hasMore || isFetching}
              onClick={() => setPage((prev) => prev + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </section>
  );
}
