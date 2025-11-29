import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ventasAPI } from '../services/api';
import type { Venta } from '../types';

export const useVentas = (params?: {
  populate?: string;
  filters?: Record<string, any>;
  pagination?: { page?: number; pageSize?: number };
  sort?: string;
}) => {
  return useQuery({
    queryKey: ['ventas', params],
    queryFn: () => ventasAPI.getAll(params),
  });
};

export const useVenta = (id: number, populate?: string) => {
  return useQuery({
    queryKey: ['venta', id, populate],
    queryFn: () => ventasAPI.getById(id, populate),
    enabled: !!id,
  });
};

export const useCreateVenta = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      fecha?: string;
      productos: Array<{
        id: number;
        cantidad: number;
      }>;
    }) => ventasAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ventas'] });
      queryClient.invalidateQueries({ queryKey: ['productos'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-stats'] });
    },
  });
};

export const useCancelVenta = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => ventasAPI.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ventas'] });
      queryClient.invalidateQueries({ queryKey: ['venta'] });
      queryClient.invalidateQueries({ queryKey: ['productos'] });
      queryClient.invalidateQueries({ queryKey: ['inventory-stats'] });
    },
  });
};

export const useDeleteVenta = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (documentId: string) => ventasAPI.delete(documentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ventas'] });
    },
  });
};
