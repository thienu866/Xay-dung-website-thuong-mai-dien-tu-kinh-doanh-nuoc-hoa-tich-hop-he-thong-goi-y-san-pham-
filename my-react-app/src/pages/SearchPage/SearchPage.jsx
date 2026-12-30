import "./SearchPage.css";
import { useMemo, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const qFromUrl = (params.get("q") || "").trim();

  const [q, setQ] = useState(qFromUrl);
  const inputRef = useRef(null);
  const hasText = q.trim().length > 0;

  // ✅ products from backend
  const [allProducts, setAllProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoadingProducts(true);
        const res = await fetch(`${API_BASE}/api/products`);
        const data = await res.json();
        if (!alive) return;

        setAllProducts(Array.isArray(data?.items) ? data.items : []);
      } catch {
        if (!alive) return;
        setAllProducts([]);
      } finally {
        if (!alive) return;
        setLoadingProducts(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  // ✅ sync state khi URL đổi (back/forward)
  useEffect(() => {
    setQ(qFromUrl);
  }, [qFromUrl]);

  // ✅ debounce cập nhật query param theo input
  useEffect(() => {
    const v = q.trim();

    const t = setTimeout(() => {
      if (!v) setParams({}, { replace: true });
      else setParams({ q: v }, { replace: true });
    }, 200);

    return () => clearTimeout(t);
  }, [q, setParams]);

  // (Giữ lại để Enter vẫn submit được)
  const submit = (e) => {
    e.preventDefault();
    const v = q.trim();
    if (!v) {
      setParams({}, { replace: true });
      return;
    }
    setParams({ q: v }, { replace: true });
  };

  // ✅ reset chắc chắn, không rác history
  const reset = () => {
    setQ("");
    setParams({}, { replace: true });
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const results = useMemo(() => {
    const key = qFromUrl.toLowerCase();
    if (!key) return [];
    return allProducts.filter((p) => {
      const name = (p.name || "").toLowerCase();
      const subtitle = (p.subtitle || "").toLowerCase();
      return name.includes(key) || subtitle.includes(key);
    });
  }, [qFromUrl, allProducts]);

  const heroBig = qFromUrl ? qFromUrl.replace(/\s+/g, "") : "SEARCH";
  const heroSmall = qFromUrl ? `"${qFromUrl.toUpperCase()}"` : null;

  return (
    <main className="jp-search">
      <section className={`jp-hero ${qFromUrl ? "is-query" : ""}`}>
        <form
          className={`jp-heroForm ${hasText ? "has-text" : ""}`}
          onSubmit={submit}
          onClick={() => inputRef.current?.focus()}
        >
          <div className={`jp-big ${qFromUrl ? "is-query" : ""}`}>{heroBig}</div>

          <div className="jp-caret" aria-hidden="true" />

          <input
            ref={inputRef}
            className="jp-inputOverlay"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search products"
            onKeyDown={(e) => {
              if (e.key === "Escape") reset();
            }}
          />

          {heroSmall && <div className="jp-quote">{heroSmall}</div>}
        </form>

        <div className="jp-metaRow">
          <div className="jp-leftMeta">
            {qFromUrl ? `${results.length} RESULTS` : "HOME / SEARCH PAGE"}
          </div>

          {qFromUrl ? (
            <button type="button" className="jp-reset" onClick={reset}>
              RESET
            </button>
          ) : (
            <div className="jp-rightMeta" />
          )}
        </div>
      </section>

      {qFromUrl && (
        <section className="jp-results">
          {loadingProducts ? (
            <div className="jp-empty">Loading...</div>
          ) : results.length === 0 ? (
            <div className="jp-empty">No products found.</div>
          ) : (
            <div className="jp-grid">
              {results.map((p) => (
                <Link key={p.id} to={`/product/${p.id}`} className="jp-card">
                  <img src={p.image} alt={p.name} className="jp-img" />
                  <div className="jp-name">{p.name}</div>
                  <div className="jp-sub">{p.subtitle}</div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}