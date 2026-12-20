import { Routes, Route, Link, useLocation, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Header } from "../layouts/Header";
import { useMarket } from "../context/Market";
import Catalog from "../pages/Catalog";
import Auth from "../pages/Auth";
import Detail from "../pages/Detail";
import Sell from "../pages/Sell";
import Messages from "../pages/Messages";
export default function App() {
  const { user, auth, ask } = useMarket(),
    { pathname } = useLocation();
  const [query, search] = useState("");
  useEffect(() => {
    window.scrollTo(0, 0);
    if (pathname !== "/") search("");
  }, [pathname]);
  const protect = (page) =>
    user ? (
      page
    ) : user === undefined ? null : (
      <button className="primary" onClick={() => ask(true)}>
        Sign in to continue
      </button>
    );
  return (
    <>
      <Header query={query} search={search} />
      <main className="wrap">
        {pathname !== "/" && (
          <Link className="back" to="/">
            <ArrowLeft size={17} />
            Marketplace
          </Link>
        )}
        <Routes>
          <Route
            path="/"
            element={
              <Catalog
                key="home"
                path="/items"
                query={query}
                reset={() => search("")}
              />
            }
          />
          {["mine", "saved"].map((name) => (
            <Route
              key={name}
              path={"/" + name}
              element={protect(
                <Catalog
                  key={name}
                  path={"/" + name}
                  reset={() => search("")}
                />,
              )}
            />
          ))}
          <Route path="/sell" element={protect(<Sell />)} />
          <Route path="/messages" element={protect(<Messages />)} />
          <Route path="/item/:id" element={<Detail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {auth && <Auth />}
    </>
  );
}
