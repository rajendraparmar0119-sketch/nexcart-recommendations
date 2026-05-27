import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';

interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  product: any;
}

interface CartState {
  items: CartItem[];
  loading: boolean;
}

export const fetchCart = createAsyncThunk('cart/fetch', async () => {
  const response = await api.get('/cart/');
  return response.data;
});

const initialState: CartState = {
  items: [],
  loading: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchCart.fulfilled, (state, action) => {
      state.items = action.payload;
    });
  },
});

export default cartSlice.reducer;
