
import { Product } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Brutus Burger Insano',
    description: 'Pão brioche, blend de 200g angus, triplo queijo cheddar, bacon em fatias grossas e cebola caramelizada.',
    price: 42.90,
    category: 'Lanches',
    image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: '2',
    name: 'Pizza Calabresa Bruta',
    description: 'Massa artesanal, molho de tomate pelado, muita calabresa, cebola roxa e orégano.',
    price: 52.00,
    category: 'Pizzas',
    image: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: '3',
    name: 'Batata Rústica FoodBrutus',
    description: 'Batatas fritas com corte rústico, tempero da casa e maionese de alho negro.',
    price: 26.00,
    category: 'Lanches',
    image: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: '4',
    name: 'Fettuccine Alfredo',
    description: 'Pasta fresca ao molho cremoso de queijo parmesão e manteiga.',
    price: 38.00,
    category: 'Massas',
    image: 'https://images.unsplash.com/photo-1673442635965-34f1b36d8944?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: '5',
    name: 'Coca-Cola 600ml',
    description: 'Garrafa pet bem gelada.',
    price: 9.50,
    category: 'Bebidas',
    image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&q=80&w=800'
  }
];

export const INITIAL_CATEGORIES = ['Todos', 'Lanches', 'Pizzas', 'Massas', 'Bebidas', 'Sobremesas'];
