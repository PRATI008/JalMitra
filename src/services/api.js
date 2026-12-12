// JalMitra Frontend API Service
// Connects to Express Backend with automatic fallback to localStorage / mock defaults

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : 'https://jalmitra-backend-h0ky.onrender.com/api');

const DEFAULT_SUPPLIERS = [
  {
  id: 1,
  name: "Mishra Water Supply",
  tagline: "Pure RO Drinking Water & Chilled Cans",
  location: "Aliganj, Lucknow",
  fullAddress: "Plot 42, Sector B, Near Kapoorthala, Aliganj, Lucknow, UP - 226024",
  distance: "1.2 km",
  deliveryTime: "20-30 mins",
  water: "Both",
  price: 30,
  coldPrice: 35,
  normalPrice: 30,
  rating: 4.8,
  ratingCount: 248,
  isVerified: true,
  image: "https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=500&auto=format&fit=crop&q=60",
  phone: "+91 98765 43210",
  openTime: "06:00 AM - 10:00 PM",
  features: ["TDS 80-120 Safe Range", "Chilled & Normal", "Same Day Express Delivery", "Sanitized Cans"]
},
  {
    id: 2,
    name: "Fresh Drop Water Services",
    tagline: "Natural Mineral & Alkaline Drinking Water",
    location: "Gomti Nagar, Lucknow",
    fullAddress: "Viram Khand 3, Near Husadiya Chauraha, Gomti Nagar, Lucknow, UP - 226010",
    distance: "2.5 km",
    deliveryTime: "25-35 mins",
    water: "Both",
    price: 25,
    coldPrice: 30,
    normalPrice: 25,
    rating: 4.9,
    ratingCount: 382,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1527613426441-4da17471b66d?w=500&auto=format&fit=crop&q=60",
    phone: "+91 98112 34567",
    openTime: "06:30 AM - 10:30 PM",
    features: ["Multi-Stage RO + UV", "Sterilized Dispenser Cans", "Free Delivery", "Pre-booking Available"]
  },
  {
    id: 3,
    name: "Aqua Pure Waters",
    tagline: "Chilled Refreshing Water Cans",
    location: "Hazratganj, Lucknow",
    fullAddress: "Shop 14, Halwasiya Market, Hazratganj, Lucknow, UP - 226001",
    distance: "3.1 km",
    deliveryTime: "30-40 mins",
    water: "Cold",
    price: 35,
    coldPrice: 35,
    normalPrice: 30,
    rating: 4.7,
    ratingCount: 195,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1564419320461-6870880221ad?w=500&auto=format&fit=crop&q=60",
    phone: "+91 99345 67890",
    openTime: "07:00 AM - 09:30 PM",
    features: ["Super Chilled 4°C", "Food Grade Plastic Jars", "Fast Service"]
  },
  {
    id: 4,
    name: "Sky Water Solutions",
    tagline: "Reliable Daily Home & Office Water Delivery",
    location: "Indira Nagar, Lucknow",
    fullAddress: "Block C, Near Munshi Pulia Metro, Indira Nagar, Lucknow, UP - 226016",
    distance: "4.2 km",
    deliveryTime: "30-45 mins",
    water: "Both",
    price: 30,
    coldPrice: 35,
    normalPrice: 30,
    rating: 4.6,
    ratingCount: 160,
    isVerified: false,
    image: "https://images.unsplash.com/photo-1559839914-ba2a66e60da4?w=500&auto=format&fit=crop&q=60",
    phone: "+91 97234 56781",
    openTime: "06:00 AM - 10:00 PM",
    features: ["Daily Subscription", "Instant Delivery", "Bulk Order Discounts"]
  },
  {
    id: 5,
    name: "Ganga Jal Supply",
    tagline: "Pure Drinking Water with Copper-Enriched Storage",
    location: "Mahanagar, Lucknow",
    fullAddress: "B-12, Gole Market, Mahanagar, Lucknow, UP - 226006",
    distance: "2.1 km",
    deliveryTime: "20-30 mins",
    water: "Both",
    price: 28,
    coldPrice: 32,
    normalPrice: 28,
    rating: 4.8,
    ratingCount: 310,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1517646287270-a5a9ca602e5c?w=500&auto=format&fit=crop&q=60",
    phone: "+91 94500 12345",
    openTime: "06:00 AM - 11:00 PM",
    features: ["Copper Filtration", "Clean Odorless Water", "Doorstep Floor Delivery"]
  },
  {
    id: 6,
    name: "Blue Wave Mineral Water",
    tagline: "High TDS Controlled Mineral Drinking Water",
    location: "Jankipuram, Lucknow",
    fullAddress: "Sector 6, Near Engineering College, Jankipuram, Lucknow, UP - 226021",
    distance: "3.8 km",
    deliveryTime: "25-35 mins",
    water: "Normal",
    price: 25,
    coldPrice: 30,
    normalPrice: 25,
    rating: 4.5,
    ratingCount: 142,
    isVerified: true,
    image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=500&auto=format&fit=crop&q=60",
    phone: "+91 93690 98765",
    openTime: "07:00 AM - 09:00 PM",
    features: ["Student & Hostel Friendly", "Low Cost Clean Water", "Cash & Online Payments"]
  }
];

export const api = {
  // --- SUPPLIERS ---
  async getSuppliers(params = {}) {
    try {
      const url = new URL(`${API_BASE_URL}/suppliers`);
      if (params.q) url.searchParams.append('q', params.q);
      if (params.waterType && params.waterType !== 'All') url.searchParams.append('waterType', params.waterType);
      if (params.sort) url.searchParams.append('sort', params.sort);

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error('Failed to fetch suppliers');
      const data = await res.json();
      return data.data;
    } catch (err) {
      console.warn('Backend unavailable, using local supplier data:', err.message);
      let list = [...DEFAULT_SUPPLIERS];
      if (params.q) {
        const q = params.q.toLowerCase();
        list = list.filter(s => s.name.toLowerCase().includes(q) || s.location.toLowerCase().includes(q));
      }
      if (params.waterType && params.waterType !== 'All') {
        list = list.filter(s => s.water === params.waterType || s.water === 'Both');
      }
      if (params.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
      if (params.sort === 'price_asc') list.sort((a, b) => a.price - b.price);
      return list;
    }
  },

  async getSupplierById(id) {
    try {
      const res = await fetch(`${API_BASE_URL}/suppliers/${id}`);
      if (!res.ok) throw new Error('Supplier not found');
      const data = await res.json();
      return data.data;
    } catch (err) {
      console.warn('Backend unavailable, resolving from local supplier list:', err.message);
      return DEFAULT_SUPPLIERS.find(s => s.id === Number(id)) || null;
    }
  },

  // --- ORDERS ---
  async getOrders(mobile = null) {
    try {
      const url = new URL(`${API_BASE_URL}/orders`);
      if (mobile) url.searchParams.append('mobile', mobile);
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error('Failed to fetch orders');
      const data = await res.json();
      return data.data;
    } catch (err) {
      console.warn('Backend unavailable, checking localStorage for orders:', err.message);
      const savedOrders = localStorage.getItem('jalmitraOrders');
      if (savedOrders) {
        try {
          return JSON.parse(savedOrders);
        } catch {
          // ignore
        }
      }
      const singleOrder = localStorage.getItem('jalmitraOrder');
      if (singleOrder) {
        try {
          return [JSON.parse(singleOrder)];
        } catch {
          // ignore
        }
      }
      return [];
    }
  },

  async getOrderById(id) {
    try {
      const res = await fetch(`${API_BASE_URL}/orders/${id}`);
      if (!res.ok) throw new Error('Order not found');
      const data = await res.json();
      return data.data;
    } catch (err) {
      console.warn('Backend unavailable, checking local order storage:', err.message);
      const orders = await this.getOrders();
      return orders.find(o => o.orderId === id) || null;
    }
  },

  async createOrder(orderPayload) {
    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to place order');
      }
      const data = await res.json();
      const placedOrder = data.data;

      // Sync with localStorage
      this._saveLocalOrder(placedOrder);
      return placedOrder;
    } catch (err) {
      console.warn('Backend order creation failed, persisting to localStorage:', err.message);
      const orderId = `JM${Date.now().toString().slice(-8)}`;
      const now = new Date();
      const fallbackOrder = {
        ...orderPayload,
        orderId,
        status: 'Placed',
        statusHistory: [
          { status: 'Placed', time: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), note: 'Order placed' }
        ],
        orderDate: now.toLocaleDateString('en-IN'),
        orderTime: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      };
      this._saveLocalOrder(fallbackOrder);
      return fallbackOrder;
    }
  },

  async updateOrderStatus(orderId, status = null, note = '') {
    try {
      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, note })
      });
      if (!res.ok) throw new Error('Failed to update status');
      const data = await res.json();
      this._updateLocalOrder(data.data);
      return data.data;
    } catch (err) {
      console.warn('Backend status update failed, updating locally:', err.message);
      const order = await this.getOrderById(orderId);
      if (order) {
        const flow = ['Placed', 'Accepted', 'Preparing', 'Out for Delivery', 'Delivered'];
        const next = status || flow[Math.min(flow.indexOf(order.status) + 1, flow.length - 1)];
        order.status = next;
        this._updateLocalOrder(order);
        return order;
      }
      return null;
    }
  },

  async cancelOrder(orderId, reason = 'Cancelled by user') {
    try {
      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      if (!res.ok) throw new Error('Failed to cancel order');
      const data = await res.json();
      this._updateLocalOrder(data.data);
      return data.data;
    } catch (err) {
      console.warn('Backend cancel failed, updating locally:', err.message);
      const order = await this.getOrderById(orderId);
      if (order) {
        order.status = 'Cancelled';
        order.cancelReason = reason;
        this._updateLocalOrder(order);
        return order;
      }
      return null;
    }
  },

  // --- AUTH & PROFILE ---
  async login(payload) {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Login failed');
      }
      const data = await res.json();
      localStorage.setItem('jalmitraLogin', 'true');
      localStorage.setItem('jalmitraUser', JSON.stringify(data.data));
      return data.data;
    } catch (err) {
      console.warn('Backend login failed, storing locally:', err.message);
      const user = {
        mobile: payload.mobile,
        name: payload.name || `User ${payload.mobile.slice(-4)}`,
        address: payload.address || '',
        location: payload.location || 'Lucknow'
      };
      localStorage.setItem('jalmitraLogin', 'true');
      localStorage.setItem('jalmitraUser', JSON.stringify(user));
      return user;
    }
  },

  async getProfile(mobile) {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/profile/${mobile}`);
      if (!res.ok) throw new Error('Profile not found');
      const data = await res.json();
      return data.data;
    } catch (err) {
      const saved = localStorage.getItem('jalmitraUser');
      return saved ? JSON.parse(saved) : null;
    }
  },

  async updateProfile(mobile, payload) {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/profile/${mobile}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Profile update failed');
      const data = await res.json();
      localStorage.setItem('jalmitraUser', JSON.stringify(data.data));
      return data.data;
    } catch (err) {
      const current = localStorage.getItem('jalmitraUser');
      const merged = { ...(current ? JSON.parse(current) : {}), ...payload };
      localStorage.setItem('jalmitraUser', JSON.stringify(merged));
      return merged;
    }
  },

  // --- REVIEWS ---
  async getReviews() {
    try {
      const res = await fetch(`${API_BASE_URL}/reviews`);
      if (!res.ok) throw new Error('Failed to fetch reviews');
      const data = await res.json();
      return data.data;
    } catch (err) {
      return [
        {
          id: 1,
          name: "Priya Sharma",
          image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
          rating: 5,
          text: "Paani bilkul fresh aur chilled time par deliver hua. Service kaafi reliable hai, app use karna bahut aasan hai!",
          supplierName: "Mishra Water Supply"
        },
        {
          id: 2,
          name: "Rahul Verma",
          image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
          rating: 5,
          text: "Water jar bilkul clean aur sealed tha. Delivery boy ne 2nd floor par safely pahunchaya. 5 stars!",
          supplierName: "Fresh Drop Water"
        }
      ];
    }
  },

  async submitReview(reviewPayload) {
    try {
      const res = await fetch(`${API_BASE_URL}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewPayload)
      });
      if (!res.ok) throw new Error('Failed to submit review');
      const data = await res.json();
      return data.data;
    } catch (err) {
      console.warn('Backend review submission failed:', err.message);
      return { id: Date.now(), ...reviewPayload, date: 'Just now' };
    }
  },

  // --- NOTIFICATIONS ---
  async getNotifications() {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications`);
      if (!res.ok) throw new Error('Failed to fetch notifications');
      const data = await res.json();
      return data.data;
    } catch (err) {
      return [
        {
          id: 1,
          title: "Fast Water Delivery Available",
          message: "Suppliers in Lucknow are delivering in 20-30 mins.",
          time: "Today",
          isRead: false
        }
      ];
    }
  },

  async markAllNotificationsRead() {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/mark-all-read`, {
        method: 'PATCH'
      });
      if (!res.ok) throw new Error('Failed to mark notifications read');
      const data = await res.json();
      return data.data;
    } catch (err) {
      return { success: true };
    }
  },

  // Helper local persistence
  _saveLocalOrder(order) {
    try {
      localStorage.setItem('jalmitraOrder', JSON.stringify(order));
      const existing = localStorage.getItem('jalmitraOrders');
      let list = existing ? JSON.parse(existing) : [];
      list = [order, ...list.filter(o => o.orderId !== order.orderId)];
      localStorage.setItem('jalmitraOrders', JSON.stringify(list));
    } catch (e) {
      console.error(e);
    }
  },

  _updateLocalOrder(updatedOrder) {
    try {
      localStorage.setItem('jalmitraOrder', JSON.stringify(updatedOrder));
      const existing = localStorage.getItem('jalmitraOrders');
      if (existing) {
        let list = JSON.parse(existing);
        list = list.map(o => o.orderId === updatedOrder.orderId ? updatedOrder : o);
        localStorage.setItem('jalmitraOrders', JSON.stringify(list));
      }
    } catch (e) {
      console.error(e);
    }
  }
};

export default api;


