import React, { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Artisans() {
  const [artisans, setArtisans] = useState([]);
  useEffect(() => { api.artisans().then(setArtisans).catch(() => {}); }, []);

  return (
    <>
      <div className="pagetitle">
        <div>
          <h1>Artisans</h1>
          <p>Onboarded artisans and their KYC / listing status</p>
        </div>
      </div>
      <div className="card">
        <table>
          <thead>
            <tr><th>Name</th><th>Phone</th><th>Region</th><th>Craft cluster</th><th>Products</th><th>KYC</th></tr>
          </thead>
          <tbody>
            {artisans.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td>
                <td>{a.phone}</td>
                <td>{a.region || "—"}</td>
                <td>{a.craftCluster || "—"}</td>
                <td>{a._count?.products ?? 0}</td>
                <td><span className={`badge ${a.kycStatus}`}>{a.kycStatus}</span></td>
              </tr>
            ))}
            {artisans.length === 0 && <tr><td colSpan={6}>No artisans onboarded yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
