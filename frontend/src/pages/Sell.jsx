import { useState } from "react";
import PriceHint from "../components/PriceHint";
import { Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useMarket } from "../context/Market";
import { api, reason } from "../services/api";
import { categories, conditions } from "../utils/items";
export default function Sell() {
  const [product, update] = useState();
  function compare(e) {
    const { title, category, condition } = e.currentTarget.elements;
    update({
      title: title.value,
      category: category.value,
      condition: condition.value,
    });
  }
  const { act, notify } = useMarket(),
    nav = useNavigate();
  const [description, set] = useState(""),
    [busy, wait] = useState(false),
    [source, label] = useState("");
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const photo = data.photo;
    delete data.photo;
    if (photo.size > 5242880) return notify("Photo exceeds 5 MB");
    const form = new FormData();
    form.append("data", JSON.stringify(data));
    form.append("photo", photo);
    wait(true);
    await act(
      () => api.post("/items", form),
      () => nav("/mine"),
    );
    wait(false);
  }
  async function draft(form) {
    if (!form.elements.title.reportValidity()) return;
    const { title, category, condition } = Object.fromEntries(
      new FormData(form),
    );
    wait(true);
    try {
      const { data } = await api.post("/draft", {
        title,
        category,
        condition,
        description,
      });
      set(data.description);
      label(data.source);
    } catch (e) {
      notify(reason(e));
    } finally {
      wait(false);
    }
  }
  return (
    <section className="panel">
      <h2>Sell an item</h2>
      <form onSubmit={submit} onChange={compare}>
        <label>
          Item title
          <input
            required
            minLength={3}
            maxLength={90}
            name="title"
            placeholder="e.g. Engineering mathematics textbook"
          />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label>
            Category
            <select name="category">
              {Object.keys(categories)
                .slice(1)
                .map((c) => (
                  <option key={c}>{c}</option>
                ))}
            </select>
          </label>
          <label>
            Condition
            <select name="condition">
              {conditions.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Price (₹)
          <input type="number" required min="1" max="1000000" name="price" />
        </label>
        <PriceHint product={product} />
        <label>
          Campus pickup location
          <input name="location" required minLength={2} maxLength={70} />
        </label>
        <label>
          Photo · up to 5 MB
          <input
            required
            type="file"
            name="photo"
            accept="image/jpeg,image/webp,image/png"
          />
        </label>
        <label>
          Description
          <textarea
            rows={4}
            maxLength={1200}
            name="description"
            value={description}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button
          disabled={busy}
          className="link"
          type="button"
          onClick={(e) => draft(e.currentTarget.form)}
        >
          <Sparkles size={17} />
          Draft with Gemini
        </button>
        <small>
          {source && source + " · Review before publishing. "}Drafting shares
          title, category, condition and notes with Gemini when configured.
        </small>
        <button disabled={busy} className="primary">
          Publish listing
        </button>
      </form>
    </section>
  );
}
