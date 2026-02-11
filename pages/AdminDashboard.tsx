
import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { TrendingUp, DollarSign, Package, Sparkles, PlusSquare, Receipt, Target, Calendar, Settings, Truck, ShoppingBag, CheckCircle2, Clock, XCircle, History, Trash2 } from 'lucide-react';
import { Order, Product, StoreConfig, OrderStatus } from '../types';

interface AdminDashboardProps {
  orders: Order[];
  products: Product[];
  storeConfig: StoreConfig;
  onUpdateConfig: (c: StoreConfig) => void;
  onUpdateStatus: (id: string, s: OrderStatus) => void;
  deleteOrder: (id: string) => void;
}

type Period = 'today' | 'current_month' | 'prev_month' | 'next_month' | 'last_year';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ orders, products, storeConfig, onUpdateConfig, onUpdateStatus, deleteOrder }) => {
  const [period, setPeriod] = useState<Period>('current_month');
  const [viewMode, setViewMode] = useState<'active' | 'history'>('active');
  
  const filteredOrders = useMemo(() => {
    const now = new Date();
    return orders.filter(o => {
      const d = new Date(o.timestamp);
      // PERFORMANCE: Apenas pedidos marcados como FINALIZADOS (finished)
      const isFinished = o.status === 'finished';
      if (!isFinished) return false;

      switch (period) {
        case 'today':
          return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        case 'current_month':
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        case 'prev_month':
          const prev = new Date();
          prev.setMonth(now.getMonth() - 1);
          return d.getMonth() === prev.getMonth() && d.getFullYear() === prev.getFullYear();
        case 'next_month':
          const next = new Date();
          next.setMonth(now.getMonth() + 1);
          return d.getMonth() === next.getMonth() && d.getFullYear() === next.getFullYear();
        case 'last_year':
          return d.getFullYear() === now.getFullYear() - 1;
        default:
          return true;
      }
    });
  }, [orders, period]);

  const stats = useMemo(() => {
    const revenue = filteredOrders.reduce((sum, o) => sum + o.total, 0);
    const averageTicket = filteredOrders.length > 0 ? revenue / filteredOrders.length : 0;
    return { revenue, count: filteredOrders.length, averageTicket };
  }, [filteredOrders]);

  const chartData = useMemo(() => {
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const data = days.map(day => ({ name: day, sales: 0 }));
    filteredOrders.forEach(o => {
      const d = new Date(o.timestamp);
      const dayName = days[d.getDay()];
      const dayData = data.find(item => item.name === dayName);
      if (dayData) dayData.sales += o.total;
    });
    return data;
  }, [filteredOrders]);

  const activeOrders = useMemo(() => {
    return orders.filter(o => o.status !== 'finished' && o.status !== 'cancelled');
  }, [orders]);

  const historyOrders = useMemo(() => {
    return orders.filter(o => o.status === 'finished' || o.status === 'cancelled');
  }, [orders]);

  const getStatusIcon = (s: OrderStatus) => {
    switch(s) {
      case 'pending': return <Clock className="w-4 h-4 text-orange-500" />;
      case 'confirmed': return <CheckCircle2 className="w-4 h-4 text-blue-500" />;
      case 'finished': return <Sparkles className="w-4 h-4 text-green-500" />;
      case 'cancelled': return <XCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const periodLabels: Record<Period, string> = {
    today: 'Hoje',
    current_month: 'Mês Atual',
    prev_month: 'Mês Anterior',
    next_month: 'Próximo Mês',
    last_year: 'Último Ano'
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">Gestão FoodBrutus</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-bold">Performance baseada em pedidos finalizados.</p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border dark:border-slate-800 shadow-inner overflow-x-auto no-scrollbar gap-1">
          {(['today', 'current_month', 'prev_month', 'next_month', 'last_year'] as Period[]).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all whitespace-nowrap ${period === p ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
            >
              {periodLabels[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Faturamento" value={`R$ ${stats.revenue.toFixed(2)}`} subtitle="Soma concluída" icon={<DollarSign className="text-green-500" />} color="bg-green-500/10" />
        <StatCard title="Ticket Médio" value={`R$ ${stats.averageTicket.toFixed(2)}`} subtitle="Média/Bruta" icon={<Receipt className="text-blue-500" />} color="bg-blue-500/10" />
        <StatCard title="Finalizados" value={stats.count} subtitle="Missão cumprida" icon={<TrendingUp className="text-orange-500" />} color="bg-orange-500/10" />
        <StatCard title="Produtos" value={products.length} subtitle="Itens no menu" icon={<Package className="text-purple-500" />} color="bg-purple-500/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border dark:border-slate-800 shadow-sm">
            <h3 className="text-sm font-black text-slate-900 dark:text-white mb-8 uppercase tracking-widest flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-600" /> Performance: {periodLabels[period]}
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 10, fontWeight: 'bold'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 10, fontWeight: 'bold'}} />
                  <Tooltip cursor={{fill: 'rgba(245, 158, 11, 0.05)'}} contentStyle={{borderRadius: '16px', border: 'none', backgroundColor: '#0f172a', color: '#fff'}} />
                  <Bar dataKey="sales" fill="#d97706" radius={[6, 6, 6, 6]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border dark:border-slate-800 shadow-sm">
            <h3 className="text-sm font-black text-slate-900 dark:text-white mb-6 uppercase tracking-widest">Ajustes de Logística</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <Truck className="w-4 h-4" /> Taxa de Entrega (R$)
                </label>
                <input 
                  type="number" step="0.50"
                  className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-xl outline-none font-black text-slate-900 dark:text-white border border-transparent focus:border-amber-600 transition-all shadow-inner"
                  value={storeConfig.deliveryFee}
                  onChange={e => onUpdateConfig({...storeConfig, deliveryFee: parseFloat(e.target.value)})}
                />
              </div>
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <ShoppingBag className="w-4 h-4" /> Retirada no Local
                </label>
                <button 
                  onClick={() => onUpdateConfig({...storeConfig, isPickupEnabled: !storeConfig.isPickupEnabled})}
                  className={`w-full p-4 rounded-xl font-black text-xs transition-all border-2 ${storeConfig.isPickupEnabled ? 'border-green-600 bg-green-600/10 text-green-600' : 'border-slate-100 bg-slate-50 text-slate-400 dark:bg-slate-950 dark:border-slate-800'}`}
                >
                  {storeConfig.isPickupEnabled ? 'HABILITADO' : 'DESABILITADO'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border dark:border-slate-800 shadow-sm flex flex-col min-h-[600px]">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest italic">Ordens</h3>
            <div className="flex p-1 bg-slate-50 dark:bg-slate-950 rounded-xl gap-1 shadow-inner">
              <button 
                onClick={() => setViewMode('active')}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${viewMode === 'active' ? 'bg-white dark:bg-slate-800 text-amber-600 shadow-sm' : 'text-slate-400'}`}
              >
                Novas
              </button>
              <button 
                onClick={() => setViewMode('history')}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${viewMode === 'history' ? 'bg-white dark:bg-slate-800 text-amber-600 shadow-sm' : 'text-slate-400'}`}
              >
                Histórico
              </button>
            </div>
          </div>
          
          <div className="space-y-4 flex-grow overflow-y-auto max-h-[800px] pr-2 no-scrollbar">
            {viewMode === 'active' ? (
              activeOrders.length > 0 ? activeOrders.map(order => (
                <div key={order.id} className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border dark:border-slate-800">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="font-black text-slate-900 dark:text-white text-xs uppercase italic">#{order.orderNumber} {order.customerName}</p>
                      <div className="flex items-center gap-1 mt-1">
                        {getStatusIcon(order.status)}
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">
                          {order.status === 'pending' ? 'Pendente' : 'Confirmado'}
                        </span>
                      </div>
                    </div>
                    <span className="text-amber-600 font-black text-xs">R$ {order.total.toFixed(2)}</span>
                  </div>
                  <div className="flex gap-2">
                    {order.status === 'pending' && <StatusBtn label="Aceitar" color="bg-blue-600" onClick={() => onUpdateStatus(order.id, 'confirmed')} />}
                    {order.status === 'confirmed' && <StatusBtn label="Finalizar" color="bg-green-600" onClick={() => onUpdateStatus(order.id, 'finished')} />}
                    <StatusBtn label="X" color="bg-slate-200 dark:bg-slate-800 text-slate-400" onClick={() => onUpdateStatus(order.id, 'cancelled')} />
                  </div>
                </div>
              )) : (
                <div className="text-center py-20 text-slate-500">
                  <p className="text-[10px] font-bold uppercase tracking-widest">Fila limpa!</p>
                </div>
              )
            ) : (
              historyOrders.length > 0 ? historyOrders.map(order => (
                <div key={order.id} className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border dark:border-slate-800 group">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-black text-slate-900 dark:text-white text-[10px] uppercase">#{order.orderNumber} - {order.customerName}</p>
                      <span className={`text-[8px] font-black uppercase ${order.status === 'finished' ? 'text-green-500' : 'text-red-500'}`}>
                        {order.status === 'finished' ? 'Finalizado' : 'Cancelado'}
                      </span>
                    </div>
                    <button 
                      onClick={() => deleteOrder(order.id)}
                      className="p-2 text-slate-300 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-bold text-slate-400">
                    <span>{new Date(order.timestamp).toLocaleDateString()}</span>
                    <span className="text-amber-600">R$ {order.total.toFixed(2)}</span>
                  </div>
                </div>
              )) : (
                <div className="text-center py-20 text-slate-500">
                  <p className="text-[10px] font-bold uppercase tracking-widest italic">Nenhum rastro histórico.</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatusBtn: React.FC<{ label: string; color: string; onClick: () => void; textClass?: string }> = ({ label, color, onClick, textClass }) => (
  <button onClick={onClick} className={`flex-grow py-2 rounded-xl text-[9px] font-black text-white uppercase ${color} hover:brightness-110 active:scale-95 transition-all ${textClass}`}>
    {label}
  </button>
);

const StatCard: React.FC<{ title: string; value: string | number; subtitle: string; icon: React.ReactNode; color: string }> = ({ title, value, subtitle, icon, color }) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border dark:border-slate-800 flex items-center gap-4 shadow-sm">
    <div className={`p-4 rounded-2xl ${color}`}>{icon}</div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
      <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">{value}</p>
      <p className="text-[8px] font-bold text-slate-400 mt-0.5">{subtitle}</p>
    </div>
  </div>
);

export default AdminDashboard;
