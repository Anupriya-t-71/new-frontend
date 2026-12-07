import { rootApi } from "@routeiq/api";


export interface MenuResponse{
    data:{
      _id:string
        models:{
            modelId:string,
            modelName:string
        }[]
    }[]
}

export interface RoleResponse{
    result:{
        roleName:string,
        permission:{
            modelId:string,
            actions:string[]
        }[]
    }[]

}

export interface UpdatePayload {
  roleName:string,
  menuId:string,
  modelId:string,
  actions:string[]
}

export interface UpdateResponse{
  success:boolean,
  message:string
}

export const menuApi = rootApi.injectEndpoints({
  endpoints: (builder) => ({
    getMenuResponse: builder.query<MenuResponse, void>({
      query:()=> `/users/getallmenus`,
    //   providesTags: ["Users"],
    }),


     getRoleResponse: builder.query<RoleResponse, void>({
      query:()=> `/users/getallrole`,
    //   providesTags: ["Users"],
    }),


    updateResponse:builder.mutation<UpdateResponse,UpdatePayload>({
       query:({roleName,...body})=> ({
        url:`/users/updaterole/${roleName}`,
        method:"PUT",
        body
       }),
    })
  }),
});

export const {
  useGetMenuResponseQuery,useGetRoleResponseQuery,useUpdateResponseMutation
} = menuApi;