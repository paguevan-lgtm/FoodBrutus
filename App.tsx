
import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { ShoppingCart, LayoutDashboard, Sparkles, Trash2, ChevronRight, Menu as MenuIcon, X, Send, Moon, Sun, Plus, Utensils, MapPin, ShoppingBag, Box, Image as ImageIcon, Beef } from 'lucide-react';
import { Product, CartItem, Order, StoreConfig, DeliveryType, OrderStatus } from './types';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from './constants';
import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import ProductManagement from './pages/ProductManagement';
import AIStudio from './pages/AIStudio';

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('snack_products');
    const data = saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    
    // Patch forçado para atualizar a imagem do Fettuccine se o link estiver quebrado ou for o antigo
    return data.map((p: Product) => {
      if (p.name === 'Fettuccine Alfredo') {
        const currentUrl = p.image || '';
        // Se a imagem for a antiga, a quebrada ou estiver vazia, forçamos a nova URL de massa real
        if (currentUrl.includes('photo-1645112481338-35624bbdc170') || currentUrl.includes('photo-1621961458348-f013d219b50c') || !currentUrl) {
          return { ...p, image: 'https://images.unsplash.com/photo-1673442635965-34f1b36d8944?auto=format&fit=crop&q=80&w=800' };
        }
      }
      return p;
    });
  });

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('snack_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('snack_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [storeConfig, setStoreConfig] = useState<StoreConfig>(() => {
    const saved = localStorage.getItem('snack_config');
    return saved ? JSON.parse(saved) : { deliveryFee: 7.00, isPickupEnabled: true };
  });

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('snack_theme');
    if (saved) return saved === 'dark';
    return true; // Padrão escuro
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('snack_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('snack_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('snack_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('snack_config', JSON.stringify(storeConfig));
  }, [storeConfig]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    localStorage.setItem('snack_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleCheckout = (customerInfo: { name: string; address: string; payment: string; deliveryType: DeliveryType }) => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = customerInfo.deliveryType === 'delivery' ? storeConfig.deliveryFee : 0;
    const total = subtotal + deliveryFee;

    const today = new Date().toISOString().split('T')[0];
    const unconfirmedToday = orders.filter(o => 
      o.timestamp.startsWith(today) && (o.status === 'pending' || o.status === 'confirmed')
    ).length;
    
    const orderNumber = unconfirmedToday + 1;

    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      orderNumber,
      items: [...cart],
      total,
      deliveryFee,
      customerName: customerInfo.name,
      address: customerInfo.address,
      paymentMethod: customerInfo.payment,
      status: 'pending',
      deliveryType: customerInfo.deliveryType,
      timestamp: new Date().toISOString()
    };

    setOrders(prev => [newOrder, ...prev]);

    const itemsText = cart.map(item => `${item.quantity}x ${item.name} - R$ ${(item.price * item.quantity).toFixed(2)}`).join('\n');
    const deliveryInfo = customerInfo.deliveryType === 'delivery' 
      ? `*Entrega:* R$ ${deliveryFee.toFixed(2)}\n*Endereço:* ${customerInfo.address}`
      : `*Retirada no Estabelecimento*`;

    const message = encodeURIComponent(
      `*🍔 Pedido #${orderNumber} - FoodBrutus*\n\n` +
      `*Cliente:* ${customerInfo.name}\n` +
      `${deliveryInfo}\n` +
      `*Pagamento:* ${customerInfo.payment}\n\n` +
      `*Itens:*\n${itemsText}\n\n` +
      `*Total: R$ ${total.toFixed(2)}*`
    );

    window.open(`https://wa.me/5511999999999?text=${message}`, '_blank');
    setCart([]);
    setIsCartOpen(false);
  };

  const toggleOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  };

  const deleteOrder = (orderId: string) => {
    if (window.confirm('Excluir este pedido permanentemente do histórico?')) {
      setOrders(prev => prev.filter(o => o.id !== orderId));
    }
  };

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col bg-[#FDFDFD] dark:bg-[#020617] transition-colors duration-300">
        <Navbar 
          cartCount={cart.reduce((s, i) => s + i.quantity, 0)} 
          onCartClick={() => setIsCartOpen(true)}
          darkMode={darkMode}
          toggleDarkMode={() => setDarkMode(!darkMode)}
        />
        
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home products={products} onAddToCart={addToCart} categories={categories} />} />
            <Route path="/admin/*" element={
              <AdminLayout 
                orders={orders} 
                products={products} 
                storeConfig={storeConfig} 
                onUpdateConfig={setStoreConfig} 
                onUpdateStatus={toggleOrderStatus} 
                deleteOrder={deleteOrder} 
                categories={categories} 
                onUpdateProducts={setProducts} 
                onUpdateCategories={setCategories} 
              />
            } />
          </Routes>
        </main>

        <CartDrawer 
          isOpen={isCartOpen} 
          onClose={() => setIsCartOpen(false)} 
          items={cart} 
          products={products}
          storeConfig={storeConfig}
          onAddToCart={addToCart}
          onRemove={removeFromCart}
          onUpdateQty={updateQuantity}
          onCheckout={handleCheckout}
        />

        <Footer />
      </div>
    </HashRouter>
  );
};

const AdminLayout: React.FC<any> = ({ orders, products, storeConfig, onUpdateConfig, onUpdateStatus, deleteOrder, categories, onUpdateProducts, onUpdateCategories }) => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path || (path !== '/admin' && location.pathname.startsWith(path));

  return (
    <div className="space-y-8">
      <nav className="flex p-1.5 bg-white dark:bg-slate-900/50 rounded-2xl border dark:border-slate-800 shadow-sm overflow-x-auto no-scrollbar gap-1 max-w-fit mx-auto sm:mx-0">
        <Link 
          to="/admin" 
          className={`px-6 py-2.5 rounded-xl text-sm font-black flex items-center gap-2 transition-all ${
            location.pathname === '/admin' 
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20' 
              : 'text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" /> Painel
        </Link>
        <Link 
          to="/admin/products" 
          className={`px-6 py-2.5 rounded-xl text-sm font-black flex items-center gap-2 transition-all ${
            isActive('/admin/products') 
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20' 
              : 'text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Box className="w-4 h-4" /> Produtos
        </Link>
        <Link 
          to="/admin/studio" 
          className={`px-6 py-2.5 rounded-xl text-sm font-black flex items-center gap-2 transition-all ${
            isActive('/admin/studio') 
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20' 
              : 'text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" /> Estúdio IA
        </Link>
      </nav>
      <Routes>
        <Route index element={<AdminDashboard orders={orders} products={products} storeConfig={storeConfig} onUpdateConfig={onUpdateConfig} onUpdateStatus={onUpdateStatus} deleteOrder={deleteOrder} />} />
        <Route path="products" element={<ProductManagement products={products} categories={categories} onUpdateProducts={onUpdateProducts} onUpdateCategories={onUpdateCategories} />} />
        <Route path="studio" element={<AIStudio onAddProduct={(p: any) => onUpdateProducts([...products, p])} categories={categories} />} />
      </Routes>
    </div>
  );
};

const Navbar: React.FC<{ 
  cartCount: number; 
  onCartClick: () => void; 
  darkMode: boolean; 
  toggleDarkMode: () => void 
}> = ({ cartCount, onCartClick, darkMode, toggleDarkMode }) => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <nav className="bg-white/90 dark:bg-[#020617]/90 border-b dark:border-slate-800 sticky top-0 z-50 h-20 shadow-sm backdrop-blur-md">
      <div className="container mx-auto px-4 h-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-amber-600 p-2.5 rounded-2xl shadow-lg shadow-amber-600/20 group-hover:scale-110 transition-transform">
            <Beef className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-black text-gray-900 dark:text-white block leading-tight tracking-tighter uppercase italic">FoodBrutus</span>
            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-[0.2em]">O Sabor dos Fortes</span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <button 
            onClick={toggleDarkMode}
            className="p-3 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 rounded-xl hover:scale-105 transition-all"
            aria-label="Alternar Tema"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          
          <Link 
            to={isAdmin ? "/" : "/admin"} 
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
              isAdmin 
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200' 
                : 'bg-amber-50 dark:bg-amber-900/20 text-amber-600'
            }`}
          >
            {isAdmin ? <MenuIcon className="w-4 h-4" /> : <LayoutDashboard className="w-4 h-4" />}
            <span className="hidden sm:inline">{isAdmin ? "Sair do Painel" : "Gestão"}</span>
          </Link>

          {!isAdmin && (
            <button 
              onClick={onCartClick}
              className="relative p-3 bg-slate-900 dark:bg-amber-600 text-white rounded-xl hover:scale-105 transition-transform shadow-lg shadow-slate-200 dark:shadow-none"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-full border-2 border-white dark:border-slate-900">
                  {cartCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

const CartDrawer: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  items: CartItem[]; 
  products: Product[];
  storeConfig: StoreConfig;
  onAddToCart: (p: Product) => void;
  onRemove: (id: string) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onCheckout: (info: any) => void;
}> = ({ isOpen, onClose, items, products, storeConfig, onAddToCart, onRemove, onUpdateQty, onCheckout }) => {
  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [form, setForm] = useState({ name: '', address: '', payment: 'Pix', deliveryType: 'delivery' as DeliveryType });
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = form.deliveryType === 'delivery' ? storeConfig.deliveryFee : 0;
  const total = subtotal + deliveryFee;

  const suggestions = useMemo(() => {
    const hasDrink = items.some(i => i.category === 'Bebidas');
    const hasSnack = items.some(i => i.category === 'Lanches');
    let list: Product[] = [];
    if (!hasDrink) {
      const drink = products.find(p => p.category === 'Bebidas');
      if (drink) list.push(drink);
    }
    if (!hasSnack) {
      const snack = products.find(p => p.category === 'Lanches' && !items.find(i => i.id === p.id));
      if (snack) list.push(snack);
    }
    return list.slice(0, 2);
  }, [items, products]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden">
      <div className="absolute inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 max-w-md w-full bg-white dark:bg-slate-950 shadow-2xl flex flex-col animate-slide-in-right">
        <div className="p-6 border-b dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Meu Carrinho</h2>
            <p className="text-xs font-bold text-amber-600 uppercase tracking-widest">{items.length} itens brutos</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="text-center py-20">
              <Beef className="w-16 h-16 text-slate-200 dark:text-slate-800 mx-auto mb-4" />
              <p className="text-slate-400 font-bold uppercase tracking-widest">Nada por aqui ainda</p>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-6">
              <div className="space-y-4">
                {items.map(item => (
                  <div key={item.id} className="flex gap-4 p-3 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl">
                    <img src={item.image} className="w-20 h-20 object-cover rounded-xl" alt={item.name} />
                    <div className="flex-grow">
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm">{item.name}</h3>
                      <p className="text-xs font-black text-amber-600">R$ {item.price.toFixed(2)}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
                          <button onClick={() => onUpdateQty(item.id, -1)} className="w-7 h-7 flex items-center justify-center font-bold text-slate-500">-</button>
                          <span className="w-8 text-center text-xs font-black dark:text-white">{item.quantity}</span>
                          <button onClick={() => onUpdateQty(item.id, 1)} className="w-7 h-7 flex items-center justify-center font-bold text-slate-500">+</button>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => onRemove(item.id)} className="p-1 text-slate-300 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>

              {suggestions.length > 0 && (
                <div className="mt-8 pt-8 border-t dark:border-slate-800 animate-fade-in">
                  <h4 className="text-xs font-black text-amber-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> Que tal complementar?
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {suggestions.map(s => (
                      <div key={s.id} className="flex items-center gap-4 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 rounded-2xl">
                        <img src={s.image} className="w-12 h-12 rounded-lg object-cover" alt={s.name} />
                        <div className="flex-grow">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">{s.name}</p>
                          <p className="text-xs font-black text-amber-600">R$ {s.price.toFixed(2)}</p>
                        </div>
                        <button onClick={() => onAddToCart(s)} className="bg-white dark:bg-amber-600 p-2 rounded-lg shadow-sm text-amber-600 dark:text-white hover:scale-110 transition-transform"><Plus className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Finalização</h3>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setForm({...form, deliveryType: 'delivery'})}
                  className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 font-bold text-xs transition-all ${form.deliveryType === 'delivery' ? 'border-amber-600 bg-amber-600 text-white' : 'bg-slate-50 dark:bg-slate-900 border-transparent text-slate-400'}`}
                >
                  <MapPin className="w-4 h-4" /> ENTREGA
                </button>
                <button 
                  disabled={!storeConfig.isPickupEnabled}
                  onClick={() => setForm({...form, deliveryType: 'pickup'})}
                  className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 font-bold text-xs transition-all ${!storeConfig.isPickupEnabled ? 'opacity-20 cursor-not-allowed' : form.deliveryType === 'pickup' ? 'border-amber-600 bg-amber-600 text-white' : 'bg-slate-50 dark:bg-slate-900 border-transparent text-slate-400'}`}
                >
                  <ShoppingBag className="w-4 h-4" /> RETIRADA
                </button>
              </div>

              <div className="space-y-4">
                <input type="text" placeholder="Seu Nome" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-transparent focus:border-amber-500 p-4 rounded-xl outline-none text-slate-900 dark:text-white font-bold" />
                {form.deliveryType === 'delivery' && (
                  <textarea placeholder="Endereço de Entrega" value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-transparent focus:border-amber-500 p-4 rounded-xl outline-none text-slate-900 dark:text-white font-bold h-24" />
                )}
                <select value={form.payment} onChange={e => setForm({...form, payment: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-transparent focus:border-amber-500 p-4 rounded-xl outline-none text-slate-900 dark:text-white font-bold">
                  <option>Pix</option>
                  <option>Cartão</option>
                  <option>Dinheiro</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t dark:border-slate-800 bg-white dark:bg-slate-950">
            <div className="space-y-1 mb-6">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Subtotal</span>
                <span>R$ {subtotal.toFixed(2)}</span>
              </div>
              {form.deliveryType === 'delivery' && (
                <div className="flex justify-between text-xs text-amber-600">
                  <span>Entrega</span>
                  <span>R$ {deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t dark:border-slate-800">
                <span className="text-slate-900 dark:text-white font-black">TOTAL</span>
                <span className="text-2xl font-black text-amber-600">R$ {total.toFixed(2)}</span>
              </div>
            </div>
            {step === 'cart' ? (
              <button onClick={() => setStep('checkout')} className="w-full bg-amber-600 text-white font-black py-4 rounded-xl hover:bg-amber-700 transition-all flex items-center justify-center gap-2">Prosseguir <ChevronRight className="w-5 h-5" /></button>
            ) : (
              <button onClick={() => onCheckout(form)} disabled={!form.name || (form.deliveryType === 'delivery' && !form.address)} className="w-full bg-green-600 text-white font-black py-4 rounded-xl hover:bg-green-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50">Pedir no WhatsApp <Send className="w-5 h-5" /></button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const Footer: React.FC = () => (
  <footer className="bg-slate-900 dark:bg-black text-slate-600 py-12 text-center text-xs border-t dark:border-slate-900">
    <div className="container mx-auto px-4">
      <p>© 2024 FoodBrutus - O Sabor dos Fortes. Todos os direitos reservados.</p>
    </div>
  </footer>
);

export default App;
