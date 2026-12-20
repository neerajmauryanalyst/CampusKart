import {
  ArrowRight,
  SlidersHorizontal,
  ChevronDown,
  GraduationCap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useData } from "../hooks/useData";
import { categories, conditions } from "../utils/items";
import Card from "../components/Card";
import examples from "../assets/examples.json";
export default function Catalog({ path, query = "", reset }) {
  const home = path === "/items";
  const { data = [], isPending, isError, refetch } = useData(path, !home);
  const saved = useData("/saved", true).data || [];
  const [cat, choose] = useState("All"),
    [sort, order] = useState("Newest first"),
    [filters, show] = useState(false),
    [limit, max] = useState(""),
    [condition, set] = useState("");
  const preview = home && !isError && !isPending && data.length === 0;
  const items = (preview ? examples : data)
    .filter(
      (i) =>
        (cat === "All" || cat === i.category) &&
        (!limit || i.price <= +limit) &&
        (!condition || i.condition === condition) &&
        [i.title, i.category, i.description, i.location]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Newest first"
        ? b.id - a.id
        : sort === "Price ↑"
          ? a.price - b.price
          : b.price - a.price,
    );
  function clear() {
    choose("All");
    set("");
    max("");
    reset();
  }
  return (
    <>
      {home && !query && (
        <motion.section
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 1 }}
          className="hero"
        >
          <div className="eyebrow">
            <GraduationCap size={19} />
            Student marketplace
          </div>
          <h1>
            Your Senior’s Essentials,
            <br />
            <em>Your Junior’s Savings.</em>
          </h1>
          <a className="dark" href="#browse">
            Explore listings <ArrowRight size={18} />
          </a>
        </motion.section>
      )}
      <div id="browse">
        {home && (
          <nav>
            {Object.entries(categories).map(([c, Icon]) => (
              <button
                key={c}
                className={cat === c ? "active" : ""}
                onClick={() => choose(c)}
              >
                <Icon size={19} />
                {c === "All"
                  ? "All items"
                  : c === "Hostel"
                    ? "Hostel essentials"
                    : c}
              </button>
            ))}
          </nav>
        )}
        <div className="row heading">
          <h2>
            {preview
              ? "Sample listings"
              : home
                ? query
                  ? "Search results"
                  : cat === "All"
                    ? "Fresh listings"
                    : cat
                : path === "/saved"
                  ? "Saved items"
                  : "My listings"}
          </h2>
          <div className="flex gap-2">
            <button
              className={
                "control " + (filters || condition || limit ? "chosen" : "")
              }
              onClick={() => show(!filters)}
            >
              <SlidersHorizontal size={16} />
              Filters
            </button>
            <label className="control">
              <select
                aria-label="Sort"
                value={sort}
                onChange={(e) => order(e.target.value)}
              >
                {["Newest first", "Price ↑", "Price ↓"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <ChevronDown size={16} />
            </label>
          </div>
        </div>
        {filters && (
          <div className="filters">
            <input
              type="number"
              min="1"
              placeholder="Max price (₹)"
              value={limit}
              onChange={(e) => max(e.target.value)}
            />
            <select value={condition} onChange={(e) => set(e.target.value)}>
              <option value="">All conditions</option>
              {conditions.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <button className="link" onClick={clear}>
              Reset
            </button>
          </div>
        )}
        {isError ? (
          <button onClick={() => refetch()}>
            Couldn’t load listings. Retry
          </button>
        ) : isPending ? (
          <p>Loading listings…</p>
        ) : items.length ? (
          <div className="cards">
            {items.map((i) => (
              <Card
                key={i.id}
                item={i}
                saved={saved.some((x) => x.id === i.id)}
              />
            ))}
          </div>
        ) : (
          <div className="empty">
            No listings here yet.{" "}
            {(query || condition || limit || cat !== "All") && (
              <button className="link" onClick={clear}>
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
