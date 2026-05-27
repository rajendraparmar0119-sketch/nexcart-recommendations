import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface WishlistItem {
  id: number;
  name: string;
  price: number;
  image_url?: string;
  category_id?: number;
  rating?: number;
}

interface WishlistState {
  items: WishlistItem[];
}

const loadFromStorage = (): WishlistItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem('wishlist');
    return data ? JSON.parse(data) : [];
  } catch { return []; }
};

const saveToStorage = (items: WishlistItem[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('wishlist', JSON.stringify(items));
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { items: [] } as WishlistState,
  reducers: {
    initWishlist: (state) => {
      state.items = loadFromStorage();
    },
    addToWishlist: (state, action: PayloadAction<WishlistItem>) => {
      const exists = state.items.some((i) => i.id === action.payload.id);
      if (!exists) {
        state.items.push(action.payload);
        saveToStorage(state.items);
      }
    },
    removeFromWishlist: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
      saveToStorage(state.items);
    },
    clearWishlist: (state) => {
      state.items = [];
      saveToStorage([]);
    },
  },
});

export const { initWishlist, addToWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
