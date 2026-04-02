import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { BASE_URL } from '@/constants/urls';
import { ICategoryCreateRequest } from '@/types/ICategoryCreateRequest';
import { ICategoryResponse } from '@/types/ICategoryResponse';
import { ICategoryUpdateRequest } from '@/types/ICategoryUpdateRequest';
import { IGenericResponse } from '@/types/IGenericResponse';

type CategoryCreatePayload = Omit<ICategoryCreateRequest, 'image'> & {
  image?: ICategoryUpdateRequest['image'];
};

const appendIfExists = (formData: FormData, key: string, value?: string) => {
  const trimmed = value?.trim();
  if (trimmed) {
    formData.append(key, trimmed);
  }
};

const buildCategoryFormData = (payload: ICategoryUpdateRequest | CategoryCreatePayload) => {
  const formData = new FormData();
  const { name, description, image } = payload;

  if ('id' in payload && payload.id) {
    formData.append('Id', payload.id);
  }

  appendIfExists(formData, 'Name', name);
  appendIfExists(formData, 'Description', description);

  if (image?.uri) {
    formData.append('Image', image as unknown as Blob);
  }

  return formData;
};

export const categoryApi = createApi({
  reducerPath: 'categoryApi',
  baseQuery: fetchBaseQuery({ baseUrl: `${BASE_URL}/api` }),
  tagTypes: ['Category'],
  endpoints: (builder) => ({
    getCategories: builder.query<IGenericResponse<ICategoryResponse[]>, void>({
      query: () => '/categories',
      providesTags: ['Category'],
    }),
    getCategoryById: builder.query<IGenericResponse<ICategoryResponse>, string>({
      query: (id) => `/categories/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Category', id }],
    }),
    createCategory: builder.mutation<IGenericResponse<ICategoryResponse>, CategoryCreatePayload>({
      query: (body) => ({
        url: '/categories',
        method: 'POST',
        body: buildCategoryFormData(body),
      }),
      invalidatesTags: ['Category'],
    }),
    updateCategory: builder.mutation<IGenericResponse<ICategoryResponse>, ICategoryUpdateRequest>({
      query: (body) => ({
        url: '/categories',
        method: 'PUT',
        body: buildCategoryFormData(body),
      }),
      invalidatesTags: (_result, _error, arg) => ['Category', { type: 'Category', id: arg.id }],
    }),
  }),
});

export const {
  useCreateCategoryMutation,
  useGetCategoriesQuery,
  useGetCategoryByIdQuery,
  useUpdateCategoryMutation,
} = categoryApi;
