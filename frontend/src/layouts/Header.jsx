import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  Heart,
  MessageCircle,
  Plus,
  MapPin,
  UserRound,
  LogOut,
  Package,
  ShoppingBag,
  GraduationCap,
  X,
} from "lucide-react";
import { useState } from "react";
import { api, session } from "../services/api";
import { useMarket } from "../context/Market";
export function Header({ query, search }) {
  const { user, ask, act } = useMarket(),
    nav = useNavigate(),
    loc = useLocation();
  const [open, set] = useState(false);
  const go = (path) => {
    set(false);
    if (!user) ask(true);
    else {
      search("");
      nav(path);
    }
  };
  return (
    <header>
      <div className="wrap bar">
        <Link
          className="brand"
          to="/"
          onClick={() => {
            search("");
            set(false);
          }}
        >
          <span>
            <ShoppingBag size={33} strokeWidth={2.4} />
            <GraduationCap size={21} />
          </span>
          Campus<b>Kart</b>
        </Link>
        <span className="campus">
          <MapPin size={17} />
          BITS Pilani
        </span>
        <div className="search">
          <Search size={20} />
          <input
            aria-label="Search listings"
            value={query}
            placeholder="Search books, electronics, cycles..."
            onChange={(e) => {
              search(e.target.value);
              if (loc.pathname !== "/") nav("/");
            }}
          />
          {query && (
            <button aria-label="Clear search" onClick={() => search("")}>
              <X size={18} />
            </button>
          )}
        </div>
        <button
          aria-label="Saved items"
          title="Saved items"
          onClick={() => go("/saved")}
        >
          <Heart />
        </button>
        <button
          aria-label="Messages"
          title="Messages"
          onClick={() => go("/messages")}
        >
          <MessageCircle />
        </button>
        <button className="primary sell" onClick={() => go("/sell")}>
          <Plus size={19} strokeWidth={2.6} />
          Sell
        </button>
        <div className="relative">
          <button
            className="account"
            aria-label={user ? "Account" : "Sign in"}
            onClick={() => (user ? set(!open) : ask(true))}
          >
            {user ? (
              user.name[0].toUpperCase()
            ) : (
              <>
                <UserRound size={20} />
                <span>Sign in</span>
              </>
            )}
          </button>
          {open && user && (
            <div className="menu">
              <strong>{user.name}</strong>
              <button onClick={() => go("/mine")}>
                <Package size={17} />
                My listings
              </button>
              <button
                onClick={() =>
                  act(
                    () => api.post("/auth/logout"),
                    () => {
                      session(null);
                      set(false);
                      nav("/");
                    },
                  )
                }
              >
                <LogOut size={17} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
