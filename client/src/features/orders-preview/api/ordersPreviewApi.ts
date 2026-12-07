import { rootApi } from "@routeiq/api";

export interface PreviewCart {
  id: number;
  products: Array<{
    id: number;
    title: string;
    quantity: number;
    total: number;
  }>;
  total: number;
  discountedTotal: number;
  userId: number;
  totalProducts: number;
  totalQuantity: number;
}

export interface PreviewCartsResponse {
  carts: PreviewCart[];
  total: number;
  skip: number;
  limit: number;
}

export const ordersPreviewApi = rootApi.injectEndpoints({
  endpoints: (builder) => ({
    getPreviewOrders: builder.query<PreviewCartsResponse, { page: number; limit: number }>({
      query: ({ page, limit }) =>
        `https://dummyjson.com/carts?limit=${limit}&skip=${(page - 1) * limit}`,
    }),
  }),
});

export const { useGetPreviewOrdersQuery } = ordersPreviewApi;
