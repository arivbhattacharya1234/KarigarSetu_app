import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { api } from "../api.js";

export default function Overview() {
  const [stats, setStats] = useState(null);
  const [channelPerf, setChannelPerf] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.overview().then(setStats).catch((e) => setError(e.message));
    api.channelPerformance().then(setChannelPerf).catch(() => {});
  }, []);

  if (error) return <div className="card">Couldn't reach the backend API ({error}). Is it running on :4000?</div>;
  if (!stats) return <div className="card">Loading…</div>;

  return (
    <>
      <div className="pagetitle">
        <div>
          <h1>Overview</h1>
          <p>Cluster-level view across all onboarded artisans and channels</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="card"><div className="stat-value">{stats.artisanCount}</div><div className="stat-label">Artisans</div></div>
        <div className="card"><div className="stat-value">{stats.productCount}</div><div className="stat-label">Products catalogued</div></div>
        <div className="card"><div className="stat-value">{stats.liveCount}</div><div className="stat-label">Live listings</div></div>
        <div className="card"><div className="stat-value">{stats.orderCount}</div><div className="stat-label">Orders</div></div>
        <div className="card"><div className="stat-value">₹{Math.round(stats.gmv).toLocaleString("en-IN")}</div><div className="stat-label">GMV</div></div>
        <div className="card"><div className="stat-value">₹{Math.round(stats.artisanEarnings).toLocaleString("en-IN")}</div><div className="stat-label">Paid to artisans</div></div>
      </div>

      <div className="card">
        <h3>Sync status by channel</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={channelPerf}>
            <CartesianGrid stroke="#DCDDC3" />
            <XAxis dataKey="channel" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="synced" stackId="a" fill="#5F7A6E" />
            <Bar dataKey="pending" stackId="a" fill="#E7E8D1" />
            <Bar dataKey="failed" stackId="a" fill="#B85042" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
