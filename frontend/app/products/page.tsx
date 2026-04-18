'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Package, Plus, DollarSign, Tag, Trash2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Product {
  id: number;
  name: string;
  price: number;
}

const fetchProducts = async (): Promise<Product[]> => {
  const response = await api.get('/api/products');
  return response.data;
};

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');

  // 1. Lấy danh sách bằng useQuery
  const { data: products = [], isLoading: loading } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts
  });

  // 2. Thêm sản phẩm bằng useMutation
  const addMutation = useMutation({
    mutationFn: async (newProduct: { name: string; price: number }) => {
      const response = await api.post('/api/products', newProduct);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate cache để tự fetch lại data mới
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setName('');
      setPrice('');
    }
  });

  // 3. Xoá sản phẩm bằng useMutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/products/${id}`);
    },
    // Áp dụng Optimistic Update với React Query
    onMutate: async (deletedId) => {
      await queryClient.cancelQueries({ queryKey: ['products'] });
      const previousProducts = queryClient.getQueryData<Product[]>(['products']);
      queryClient.setQueryData<Product[]>(['products'], (old) => 
        old ? old.filter(p => p.id !== deletedId) : []
      );
      return { previousProducts };
    },
    onError: (err, newTodo, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(['products'], context.previousProducts);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) {
      toast.error('Vui lòng nhập đầy đủ thông tin!');
      return;
    }

    const promise = addMutation.mutateAsync({ name, price: Number(price) });
    toast.promise(promise, {
      loading: 'Đang thêm sản phẩm...',
      success: 'Thêm sản phẩm thành công!',
      error: 'Lỗi khi thêm sản phẩm'
    });
  };

  const handleDelete = (id: number) => {
    const promise = deleteMutation.mutateAsync(id);
    toast.promise(promise, {
      loading: 'Đang xoá...',
      success: 'Xoá sản phẩm thành công!',
      error: 'Lỗi khi xoá sản phẩm'
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 drop-shadow-sm">
            Quản Lý Sản Phẩm
          </h1>
          <p className="text-slate-400 text-lg">Fullstack Shop - Lab 3</p>
        </header>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="md:col-span-1">
            <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6 rounded-2xl shadow-2xl">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-white">
                <Plus className="text-cyan-400" /> Thêm Mới
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                    <Tag size={16} className="text-slate-400" /> Tên Sản Phẩm
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                    placeholder="VD: iPhone 15 Pro"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                    <DollarSign size={16} className="text-slate-400" /> Giá (USD)
                  </label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                    placeholder="VD: 999"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-3 px-4 rounded-lg shadow-lg hover:shadow-cyan-500/30 transform transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <Plus size={20} /> Tạo Sản Phẩm
                </button>
              </form>
            </div>
          </div>

          {/* List Section */}
          <div className="md:col-span-2">
            <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6 md:p-8 rounded-2xl shadow-2xl min-h-[400px]">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-2 text-white">
                  <Package className="text-blue-400" /> Danh Sách
                </h2>
                <span className="bg-blue-500/20 text-blue-400 text-sm font-medium px-3 py-1 rounded-full border border-blue-500/20">
                  {products.length} Items
                </span>
              </div>

              {loading ? (
                <div className="flex justify-center items-center h-48">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
                </div>
              ) : products.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-slate-500">
                  <Package size={48} className="mb-4 opacity-50" />
                  <p>Chưa có sản phẩm nào.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {products.map((product) => (
                    <div 
                      key={product.id} 
                      className="group bg-slate-900/40 hover:bg-slate-700/40 border border-slate-700/50 p-5 rounded-xl transition-all duration-300 flex items-center justify-between shadow-sm hover:shadow-md"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center border border-cyan-500/20">
                          <Package className="text-cyan-400" size={24} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg text-slate-100 group-hover:text-cyan-300 transition-colors">
                            {product.name}
                          </h3>
                          <p className="text-slate-400 font-mono flex items-center gap-1 text-sm mt-1">
                            ID: {product.id}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="block text-xl font-bold text-emerald-400">
                            ${product.price}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors border border-transparent hover:border-red-500/30 shadow-sm"
                          title="Xoá sản phẩm"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
