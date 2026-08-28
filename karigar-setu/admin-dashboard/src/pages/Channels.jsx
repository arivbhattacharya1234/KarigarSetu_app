import React, { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Channels() {
  const [channels, setChannels] = useState([]);
  useEffect(() => { api.channels().then(setChannels).catch(() => {}); }, []);

  return (
    <>
      <div className="pagetitle">
        <div>
          <h1>Channels</h1>
          <p>Fee structure per marketplace — kept transparent, no stacked charges</p>
        </div>
      </div>
      <div className="card">
        <table>
          <thead>
            <tr><th>Channel</th><th>Fee type</th><th>Fee value</th><th>Status</th></tr>
          </thead>
          <tbody>
            {channels.map((c) => (
              <tr key={c.id}>
                <td style={{ textTransform: "capitalize" }}>{c.name.replace(/_/g, " ")}</td>
                <td>{c.feeType}</td>
                <td>{c.feeType === "zero" ? "0%" : c.feeType === "mixed" ? `${c.feeValue}% + $0.20/listing` : `${c.feeValue}%`}</td>
                <td><span className={`badge ${c.status}`}>{c.status.replace("_", " ")}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
