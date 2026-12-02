export type Product = {
  id: string; name: string; price: number; stock: number; category: string | null;
  images: string[]; variants: string[]; featured: boolean;
  status: 'draft' | 'published' | 'archived'; created_at: string;
};
export type OrderItem = { id: string; name: string; variant: string | null; unit_price: number; quantity: number };
export type Order = {
  id: string; tracking_code: string; customer_name: string; phone: string; province: string; city: string;
  address: string; postal_code: string | null; shipping_method: string; subtotal: number; shipping: number; total: number;
  payment_status: string; order_status: string; paid_at: string | null; created_at: string; order_items: OrderItem[];
};
