
import { rootApi } from "@routeiq/api";

import type { Order, OrdersResponse, CreateOrderPayload, GetOrdersParams, } from "@/features/orders/types/order.types";

export const ordersApi = rootApi.injectEndpoints({
  endpoints: (builder) => ({
    getOrders: builder.query<OrdersResponse, GetOrdersParams>({
      query: ({ page, limit, search, status }) => ({
        url: "/orders",
        params: {
          page,
          limit,
          ...(search ? { search } : {}),
          ...(status ? { status } : {}),
        },
      }),

      providesTags: (result) => [
        { type: "Orders", id: "LIST" },
        ...(result?.data.map((order) => ({
          type: "Orders" as const,
          id: order.id,
        })) ?? []),
      ],
    }),

    getOrderById: builder.query<Order, string>({
      query: (id) => `/orders/${id}`,

      providesTags: (_result, _error, id) => [
        { type: "Orders", id },
      ],
    }),

    createOrder: builder.mutation<
      Order,
      CreateOrderPayload
    >({
      query: (body) => ({
        url: "/orders",
        method: "POST",
        body,
      }),

      invalidatesTags: [
        { type: "Orders", id: "LIST" },
      ],
    }),

    updateOrderStatus: builder.mutation<
      Order,
      { id: string; status: Order["status"] }
    >({
      query: ({ id, status }) => ({
        url: `/orders/${id}/status`,
        method: "PATCH",
        body: { status },
      }),

      invalidatesTags: (_result, _error, { id }) => [
        { type: "Orders", id },
        { type: "Orders", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
  useUpdateOrderStatusMutation,
} = ordersApi;
