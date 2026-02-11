
import React, { useState } from 'react';
import { ShoppingCart, Search, Flame, Beef } from 'lucide-react';
import { Product } from '../types';

interface HomeProps {
  products: Product[];
  categories: string[];
  onAddToCart: (p: Product) => void;
}

const Home: React.FC<HomeProps> = ({ products, categories, onAddToCart }) => {
  const [filter, setFilter] = useState('Todos');
  const [search, setSearch] = useState('');

  const filteredProducts = products.filter(p => {
    const matchesCategory = filter === 'Todos' || p.category === filter;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const availableCategories = categories.filter(c => c !== 'Todos');

  return (
    <div className="space-y-12 animate-fade-in pb-12">
      <header className="relative h-[400px] rounded-[40px] overflow-hidden flex items-center p-8 md:p-16 shadow-2xl">
        <img 
          src="https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&q=80&w=2000" 
          className="absolute inset-0 w-full h-full object-cover brightness-[0.4]"
          alt="Banner Brutus"
        />
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">
            <Flame className="w-4 h-4" /> Ofertas Brutas
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white leading-none tracking-tighter uppercase italic">FoodBrutus</h1>
          <p className="text-lg text-slate-300 font-medium">Lanches insanos e pizzas gigantes para quem tem fome de verdade.</p>
        </div>
      </header>

      {/* Sticky Filters bar fixed gap */}
      <div id="menu-start" className="sticky top-20 z-40 bg-[#FDFDFD] dark:bg-[#020617] py-4 -mx-4 px-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-col md:flex-row gap-6 items-center justify-between max-w-7xl mx-auto">
          <div className="flex gap-2 overflow-x-auto pb-1 w-full md:w-auto no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-6 py-2.5 rounded-xl font-black whitespace-nowrap transition-all border-2 text-[10px] uppercase tracking-wider ${
                  filter === cat 
                    ? 'bg-amber-600 text-white border-amber-600 shadow-lg shadow-amber-600/20' 
                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-100 dark:border-slate-800 hover:border-amber-600/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="O que vai encarar hoje?"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-none bg-slate-50 dark:bg-slate-900 shadow-inner focus:ring-2 focus:ring-amber-600 focus:outline-none text-slate-800 dark:text-white font-bold"
            />
          </div>
        </div>
      </div>

      <div className="space-y-20">
        {filter === 'Todos' ? (
          availableCategories.map(cat => {
            const categoryProducts = filteredProducts.filter(p => p.category === cat);
            if (categoryProducts.length === 0) return null;

            return (
              <section key={cat} className="space-y-8">
                <div className="flex items-center gap-6">
                   <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter flex items-center gap-3">
                     <span className="bg-amber-600 w-2 h-8 rounded-full"></span>
                     {cat}
                   </h2>
                   <div className="flex-grow h-[2px] bg-slate-100 dark:bg-slate-800"></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {categoryProducts.map(product => (
                    <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
                  ))}
                </div>
              </section>
            );
          })
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
            ))}
          </div>
        )}

        {filteredProducts.length === 0 && (
          <div className="text-center py-20 bg-slate-50 dark:bg-slate-900 rounded-[40px] border-2 border-dashed border-slate-200 dark:border-slate-800">
             <Beef className="w-12 h-12 mx-auto text-slate-300 mb-4 opacity-50" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">Nenhum rastro de comida Bruta...</p>
          </div>
        )}
      </div>
    </div>
  );
};

const ProductCard: React.FC<{ product: Product; onAddToCart: (p: Product) => void }> = ({ product, onAddToCart }) => (
  <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-50 dark:border-slate-800 hover:shadow-2xl hover:shadow-amber-500/5 transition-all group overflow-hidden flex flex-col p-3">
    <div className="relative h-52 overflow-hidden rounded-[24px]">
      <img 
        src={product.image} 
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
        alt={product.name} 
      />
      <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-md text-[8px] font-black text-white uppercase tracking-widest px-3 py-1.5 rounded-full">
        {product.category}
      </div>
    </div>
    <div className="p-4 flex flex-col flex-grow">
      <h3 className="font-black text-xl text-slate-900 dark:text-white mb-2 leading-tight uppercase group-hover:text-amber-600 transition-colors">{product.name}</h3>
      <p className="text-xs text-slate-400 dark:text-slate-500 mb-6 line-clamp-2 leading-relaxed font-bold">{product.description}</p>
      <div className="mt-auto flex items-center justify-between">
        <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">R$ {product.price.toFixed(2)}</span>
        <button 
          onClick={() => onAddToCart(product)}
          className="w-12 h-12 bg-amber-600 text-white rounded-2xl flex items-center justify-center hover:bg-slate-900 dark:hover:bg-amber-700 transition-all shadow-lg active:scale-90"
        >
          <ShoppingCart className="w-5 h-5" />
        </button>
      </div>
    </div>
  </div>
);

export default Home;
