
import React, { useState } from 'react';
import { Plus, Trash2, Tag, DollarSign, Layers, X, Image as ImageIcon, Edit3, Save, Check, FolderPlus } from 'lucide-react';
import { Product } from '../types';

interface ProductManagementProps {
  products: Product[];
  categories: string[];
  onUpdateProducts: (p: Product[]) => void;
  onUpdateCategories: (c: string[]) => void;
}

const ProductManagement: React.FC<ProductManagementProps> = ({ products, categories, onUpdateProducts, onUpdateCategories }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [form, setForm] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    category: categories[1] || 'Snack',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800',
    stock: 99
  });

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategory && !categories.includes(newCategory)) {
      onUpdateCategories([...categories, newCategory]);
      setNewCategory('');
      setShowCategoryForm(false);
    }
  };

  const handleDeleteCategory = (cat: string) => {
    if (cat === 'Todos') return;
    if (window.confirm(`Deseja apagar a categoria "${cat}"? Produtos nesta categoria ficarão sem categoria vinculada.`)) {
      onUpdateCategories(categories.filter(c => c !== cat));
    }
  };

  const handleEdit = (p: Product) => {
    setForm(p);
    setEditingId(p.id);
    setShowAddForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name && form.price) {
      if (editingId) {
        onUpdateProducts(products.map(p => p.id === editingId ? { ...form as Product } : p));
      } else {
        onUpdateProducts([...products, { ...form as Product, id: Math.random().toString(36).substr(2, 9) }]);
      }
      resetForm();
    }
  };

  const resetForm = () => {
    setForm({
      name: '',
      description: '',
      price: 0,
      category: categories[1] || 'Snack',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800',
      stock: 99
    });
    setEditingId(null);
    setShowAddForm(false);
  };

  const handleDeleteProduct = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      onUpdateProducts(products.filter(p => p.id !== id));
    }
  };

  return (
    <div className="space-y-10 animate-fade-in pb-20">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-4xl font-black text-gray-900 dark:text-white">Gerenciamento</h1>
          <p className="text-gray-500 dark:text-gray-400">Controle total sobre o seu catálogo e categorias.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => { setShowCategoryForm(!showCategoryForm); setShowAddForm(false); }}
            className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-6 py-4 rounded-[20px] font-black flex items-center gap-3 hover:bg-gray-200 transition-all"
          >
            <Layers className="w-5 h-5" /> Categorias
          </button>
          <button 
            onClick={() => { setShowAddForm(!showAddForm); setShowCategoryForm(false); setEditingId(null); }}
            className="bg-amber-500 text-white px-8 py-4 rounded-[20px] font-black flex items-center gap-3 hover:bg-amber-600 shadow-xl shadow-amber-100 dark:shadow-amber-900/20 transition-all"
          >
            {showAddForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />} 
            {showAddForm ? 'Cancelar' : 'Novo Produto'}
          </button>
        </div>
      </div>

      {showCategoryForm && (
        <div className="bg-white dark:bg-gray-900 p-8 rounded-[40px] border dark:border-gray-800 shadow-2xl animate-slide-down space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-gray-900 dark:text-white">Gerenciar Categorias</h3>
            <button onClick={() => setShowCategoryForm(false)}><X className="text-gray-400"/></button>
          </div>
          <form onSubmit={handleAddCategory} className="flex gap-3">
            <input 
              type="text" 
              placeholder="Nome da nova categoria" 
              className="flex-grow bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl outline-none text-gray-900 dark:text-white font-bold"
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
            />
            <button type="submit" className="bg-amber-500 text-white px-6 py-4 rounded-2xl font-black flex items-center gap-2"><Plus/> Adicionar</button>
          </form>
          <div className="flex flex-wrap gap-3">
            {categories.map(cat => (
              <div key={cat} className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 px-4 py-2 rounded-xl border dark:border-gray-700">
                <span className="font-bold text-gray-700 dark:text-gray-300">{cat}</span>
                {cat !== 'Todos' && (
                  <button onClick={() => handleDeleteCategory(cat)} className="text-gray-400 hover:text-red-500"><X className="w-4 h-4"/></button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 p-10 rounded-[40px] border dark:border-gray-800 shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-10 animate-slide-down">
          <div className="space-y-6">
            <h3 className="text-lg font-black text-gray-900 dark:text-white border-b dark:border-gray-800 pb-4 flex items-center gap-2">
              <Tag className="w-5 h-5 text-amber-500" /> {editingId ? 'Editar Produto' : 'Dados Básicos'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Nome Comercial</label>
                <input 
                  type="text" required
                  className="w-full bg-gray-50 dark:bg-gray-800 border-none p-5 rounded-[20px] focus:ring-2 focus:ring-amber-500/20 outline-none text-gray-900 dark:text-white font-bold"
                  value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  placeholder="Ex: Master Burguer"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Descrição Curta</label>
                <textarea 
                  className="w-full bg-gray-50 dark:bg-gray-800 border-none p-5 rounded-[20px] focus:ring-2 focus:ring-amber-500/20 outline-none text-gray-900 dark:text-white font-medium"
                  rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="Descrição sedutora do produto..."
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1"><DollarSign className="w-3 h-3"/> Preço (R$)</label>
                  <input 
                    type="number" step="0.01" required
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none p-5 rounded-[20px] focus:ring-2 focus:ring-amber-500/20 outline-none text-gray-900 dark:text-white font-black"
                    value={form.price} onChange={e => setForm({...form, price: parseFloat(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1"><Layers className="w-3 h-3"/> Categoria</label>
                  <select 
                    className="w-full bg-gray-50 dark:bg-gray-800 border-none p-5 rounded-[20px] focus:ring-2 focus:ring-amber-500/20 outline-none text-gray-900 dark:text-white font-black appearance-none"
                    value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                  >
                    {categories.filter(c => c !== 'Todos').map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-6 flex flex-col">
            <h3 className="text-lg font-black text-gray-900 dark:text-white border-b dark:border-gray-800 pb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-amber-500" /> Imagem & Estoque
            </h3>
            <div className="flex-grow space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">URL da Imagem</label>
                <input 
                  type="text" 
                  className="w-full bg-gray-50 dark:bg-gray-800 border-none p-5 rounded-[20px] focus:ring-2 focus:ring-amber-500/20 outline-none text-gray-500 dark:text-gray-400 font-medium text-xs italic"
                  value={form.image} onChange={e => setForm({...form, image: e.target.value})}
                />
              </div>
              <div className="rounded-[30px] overflow-hidden border-4 border-gray-50 dark:border-gray-800 aspect-video shadow-inner bg-gray-100 dark:bg-gray-800">
                <img src={form.image} className="w-full h-full object-cover" alt="Pré-visualização" />
              </div>
            </div>
            <button type="submit" className="w-full bg-gray-900 dark:bg-amber-500 text-amber-500 dark:text-white font-black py-5 rounded-[24px] hover:scale-[1.02] transition-all shadow-xl active:scale-[0.98] mt-6 flex items-center justify-center gap-2">
              {editingId ? <><Save className="w-5 h-5"/> SALVAR ALTERAÇÕES</> : <><Plus className="w-5 h-5"/> ADICIONAR AO CARDÁPIO</>}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {products.map(p => (
          <div key={p.id} className="bg-white dark:bg-gray-900 rounded-[32px] border dark:border-gray-800 p-6 flex gap-6 items-center hover:shadow-2xl hover:shadow-gray-100 dark:hover:shadow-black/50 transition-all group">
            <div className="relative">
              <img src={p.image} className="w-24 h-24 object-cover rounded-[24px] shadow-lg group-hover:scale-110 transition-transform" alt={p.name} />
              <div className="absolute -top-2 -right-2 bg-gray-900 dark:bg-amber-500 text-[8px] text-white font-black px-2 py-1 rounded-full uppercase tracking-tighter">
                {p.category}
              </div>
            </div>
            <div className="flex-grow">
              <h3 className="font-black text-gray-900 dark:text-white text-lg leading-tight mb-1">{p.name}</h3>
              <p className="text-2xl font-black text-amber-500 tracking-tighter">R$ {p.price.toFixed(2)}</p>
              <p className="text-[10px] font-bold text-gray-400 uppercase mt-1">ID: {p.id}</p>
            </div>
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => handleEdit(p)}
                className="p-3 bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-amber-500 rounded-2xl transition-all"
                title="Editar"
              >
                <Edit3 className="w-5 h-5" />
              </button>
              <button 
                onClick={() => handleDeleteProduct(p.id)}
                className="p-3 bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-red-500 rounded-2xl transition-all"
                title="Excluir"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductManagement;
