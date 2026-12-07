import { useState } from "react";
import { useGetPreviewOrdersQuery } from "@/features/orders-preview/api/ordersPreviewApi";
import OrdersPreviewTable from "@/features/orders-preview/components/OrdersPreviewTable";

export default function OrdersPreviewPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const { currentData, isLoading, isFetching, isError, refetch } = useGetPreviewOrdersQuery({
    page,
    limit: pageSize,
  });

  return (
    <main className="mx-auto grid max-w-7xl gap-5 p-4 text-foreground sm:p-8">
      <header>
        <h1 className="m-0 text-2xl font-semibold">Paginated orders example</h1>
        <p className="mt-2 leading-relaxed text-muted-foreground">
          Sample order data from DummyJSON, loaded with server-side pagination.
        </p>
      </header>
      {isLoading && <p role="status">Loading orders...</p>}
      {isError && (
        <div role="alert">
          <p>Failed to fetch orders.</p>
          <button onClick={() => refetch()}>Retry</button>
        </div>
      )}
      {!isLoading && !isError && (
        <>
          {isFetching && <p role="status">Loading page...</p>}
          <OrdersPreviewTable
            orders={currentData?.carts ?? []}
            pagination={{
              mode: "manual",
              page,
              pageSize,
              totalItems: currentData?.total ?? 0,
              pageSizeOptions: [5, 10, 20],
              onPageChange: setPage,
              onPageSizeChange: (nextPageSize) => {
                setPageSize(nextPageSize);
                setPage(1);
              },
            }}
          />
        </>
      )}
    </main>
  );
}
