import {
  createApi,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";

export const rootApi = createApi({
  reducerPath: "rootApi",

  baseQuery: fetchBaseQuery({
    // baseUrl: import.meta.env.VITE_API_URL ?? "/api",
    // baseUrl: import.meta.env.VITE_API_URL ?? "http://localhost:8000/api",
    baseUrl: import.meta.env.VITE_API_URL ?? "http://3.133.28.120:8000/api",
    credentials: "include",
    prepareHeaders: (headers) => {
      const accessToken = localStorage.getItem("routeiq_access_token");
      if (accessToken) {
        headers.set("Authorization", `Bearer ${accessToken}`);
      }
      return headers;
    },
  }),

  tagTypes: [
    "Orders",
    "Fleet",
    "Dispatch",
    "Optimization",
    "Auth"
  ],

  endpoints: (builder) => ({
    forgotPassword: builder.mutation({
      query: (credentials) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body: credentials,
      }),
    }),
    resetPassword: builder.mutation({
      query: (data) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body: {
          newPassword: data.newPassword,
          confirmPassword: data.confirmPassword,
        },
        headers:{
          Authorization:`Bearer ${data.token}`,
        },
      }),
    }),
    }),
});
export const { useForgotPasswordMutation, useResetPasswordMutation } = rootApi;