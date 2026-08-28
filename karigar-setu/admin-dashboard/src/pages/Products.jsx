import React, { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Products() {
  const [products, setProducts] = useState([]);
  useEffect(() => { api.products().then(setProducts).catch(() => {}); }, []);

  return (
    <>
      <div className="pagetitle">
        <div>
          <h1>Products</h1>
          <p>Every catalogued product and where it's synced</p>
        </div>
      </div>
      <div className="card">
        <table>
          <thead>
            <tr><th>Title</th><th>Category</th><th>Price</th><th>Status</th><th>Channels synced</th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.finalTitle || p.aiTitle || "Untitled draft"}</td>
                <td>{p.aiCategory || "—"}</td>
                <td>{p.finalPrice ? `₹${p.finalPrice}` : "—"}</td>
                <td><span className={`badge ${p.status}`}>{p.status}</span></td>
                <td>
                  {(p.syncs || []).map((s) => (
                    <span key={s.id} className={`badge ${s.status}`} style={{ marginRight: 6 }}>
                      {s.channel?.name}
                    </span>
                  ))}
                  {(!p.syncs || p.syncs.length === 0) && "—"}
                </td>
              </tr>
            ))}
            {products.length === 0 && <tr><td colSpan={5}>No products yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
