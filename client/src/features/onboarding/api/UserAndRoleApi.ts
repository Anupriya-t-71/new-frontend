import { rootApi } from "@routeiq/api";

export interface userPayload{
  fullName:string,
  email:string,
  mobile:string,
  role:string
}
 
export interface userResponse{
  success:boolean,
  message:string,
  data:{_id:string,[key:string]:unknown}
}
 
export interface ApiUser {
  _id: string;
  userId: string;
  fullName: string;
  email: string;
  mobile: number | string; 
  depot: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}



export interface GetAllUsersResponse {
  success: boolean;
  users: ApiUser[];
}

export const userAndRoleApi = rootApi.injectEndpoints({
    endpoints: (builder) => ({
        createUser: builder.mutation<userResponse, userPayload>({
        query: (body) => ({
          url: "/users/createuser",
          method: "POST",
          body,
        }),
      }),
 
      getAllUsers: builder.query<GetAllUsersResponse, void>({
        query: () => "/users/getallusers",
}),
    })
})

export const { useCreateUserMutation,useGetAllUsersQuery } = userAndRoleApi; ;



