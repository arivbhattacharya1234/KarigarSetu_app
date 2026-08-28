import React from "react";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext.jsx";

import Onboarding from "./pages/Onboarding.jsx";
import Home from "./pages/Home.jsx";
import Capture from "./pages/Capture.jsx";
import DraftReview from "./pages/DraftReview.jsx";
import Publish from "./pages/Publish.jsx";
import Discovery from "./pages/Discovery.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import CertificateVerify from "./pages/CertificateVerify.jsx";

function RequireArtisan({ children }) {
  const { artisan } = useApp();
  if (!artisan) return <Navigate to="/onboarding" replace />;
  return children;
}

function Shell() {
  return (
    <div className="app-viewport">
      <div className="phone-frame">
        <Routes>
          <Route path="/" element={<Navigate to="/onboarding" replace />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route
            path="/home"
            element={
              <RequireArtisan>
                <Home />
              </RequireArtisan>
            }
          />
          <Route
            path="/capture"
            element={
              <RequireArtisan>
                <Capture />
              </RequireArtisan>
            }
          />
          <Route
            path="/product/:id/review"
            element={
              <RequireArtisan>
                <DraftReview />
              </RequireArtisan>
            }
          />
          <Route
            path="/product/:id/publish"
            element={
              <RequireArtisan>
                <Publish />
              </RequireArtisan>
            }
          />
          {/* Buyer side is intentionally reachable without an artisan session --
              in the real product this is a separate app; here it's one tap away for the demo. */}
          <Route path="/buyer" element={<Discovery />} />
          <Route path="/buyer/product/:id" element={<ProductDetail />} />
          <Route path="/verify/:certId" element={<CertificateVerify />} />
          <Route path="*" element={<Navigate to="/onboarding" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </AppProvider>
  );
}
