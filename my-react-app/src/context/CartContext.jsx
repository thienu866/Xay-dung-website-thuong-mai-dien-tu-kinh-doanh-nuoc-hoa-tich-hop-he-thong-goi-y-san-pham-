import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { getCart, saveCart } from "../api/cart";

const CartContext = createContext(null);
const LS_KEY = "cart_items_v1";

const MIN_QTY = 1;
const MAX_QTY = 10;

// clamp qty về [1..10]
const clampQty = (n) => {
  const x = Number(n);
  if (!Number.isFinite(x)) return MIN_QTY;
  return Math.max(MIN_QTY, Math.min(MAX_QTY, Math.floor(x)));
};

export function CartProvider({ children }) {
  const { isAuthenticated, token } = useAuth();

  const [items, setItems] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // luôn lưu local (fallback)
  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(items));
  }, [items]);

  const makeKey = (p) => `${p.id}|${p.size || ""}`;

  // ✅ ADD (có qty, clamp max 10)
  const add = (product, qty = 1) => {
    setItems((prev) => {
      if (!product?.id) return prev;

      const key = product.key || makeKey(product);
      const addQty = clampQty(qty);
      const found = prev.find((x) => x.key === key);

      if (found) {
        return prev.map((x) =>
          x.key === key
            ? {
                ...x,
                qty: Math.min(MAX_QTY, (Number(x.qty) || 0) + addQty),
              }
            : x
        );
      }

      return [...prev, { ...product, key, qty: addQty }];
    });
  };

  const remove = (key) =>
    setItems((prev) => prev.filter((x) => x.key !== key));

  // ✅ INC (không vượt 10)
  const inc = (key) =>
    setItems((prev) =>
      prev.map((x) =>
        x.key === key
          ? { ...x, qty: Math.min(MAX_QTY, (Number(x.qty) || 0) + 1) }
          : x
      )
    );

  // ✅ DEC (không xuống dưới 1 → nếu =1 thì xoá)
  const dec = (key) =>
    setItems((prev) =>
      prev
        .map((x) =>
          x.key === key
            ? { ...x, qty: Math.max(0, (Number(x.qty) || 0) - 1) }
            : x
        )
        .filter((x) => x.qty > 0)
    );

  const clear = () => setItems([]);

  const totalQty = useMemo(
    () => items.reduce((s, x) => s + (Number(x.qty) || 0), 0),
    [items]
  );

  const totalPrice = useMemo(
    () =>
      items.reduce(
        (s, x) => s + (Number(x.qty) || 0) * (Number(x.price) || 0),
        0
      ),
    [items]
  );

  // ✅ load cart từ DB khi login
  useEffect(() => {
    let alive = true;

    async function load() {
      if (!isAuthenticated || !token) return;
      try {
        const data = await getCart(token);
        if (!alive) return;

        // clamp lại data từ server cho chắc
        const safeItems = Array.isArray(data.items)
          ? data.items.map((x) => ({ ...x, qty: clampQty(x.qty) }))
          : [];

        setItems(safeItems);
      } catch (e) {
        console.error("getCart failed:", e);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, [isAuthenticated, token]);

  // ✅ save cart lên DB khi items thay đổi (debounce)
  const saveTimer = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveCart(token, items).catch((e) =>
        console.error("saveCart failed:", e)
      );
    }, 400);

    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [items, isAuthenticated, token]);

  const value = useMemo(
    () => ({
      items,
      add,
      remove,
      inc,
      dec,
      clear,
      totalQty,
      totalPrice,
    }),
    [items, totalQty, totalPrice]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
