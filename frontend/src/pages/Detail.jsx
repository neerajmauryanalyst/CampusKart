import { useParams, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useData } from "../hooks/useData";
import { useMarket } from "../context/Market";
import { money } from "../utils/items";
import examples from "../assets/examples.json";
export default function Detail() {
  const { id } = useParams(),
    nav = useNavigate(),
    { act, user, ask } = useMarket();
  const example = examples.find((item) => String(item.id) === id);
  const { data, isError } = useData(example ? "/items" : "/items/" + id);
  const i = example || data;
  if (!i) return <p>{isError ? "This listing is unavailable." : "Loading…"}</p>;
  const mine = i.owner_id === user?.id;
  function change(action) {
    act(
      () => api.patch("/items/" + id + "?action=" + action),
      () => nav("/mine"),
    );
  }
  return (
    <section className="detail">
      <img src={i.photo} alt={i.title} />
      <div className="flex flex-col gap-4">
        <small>
          {i.category} · {i.condition} · {i.status}
        </small>
        <h2>{i.title}</h2>
        <h2>{money(i.price)}</h2>
        <p>{i.description}</p>
        <strong>
          {i.seller} · {i.location}
        </strong>
        {example ? (
          <p>
            This example is for demonstration only. Use Sell to publish a real
            listing.
          </p>
        ) : mine ? (
          <button
            className="primary"
            onClick={() => change(i.status === "sold" ? "available" : "sold")}
          >
            {i.status === "sold" ? "Relist item" : "Mark as sold"}
          </button>
        ) : user ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              act(
                () =>
                  api.post("/items/" + id + "/messages", {
                    body: e.target.elements.body.value,
                    recipient: i.owner_id,
                  }),
                () => nav("/messages"),
              );
            }}
          >
            <textarea
              name="body"
              required
              maxLength={1000}
              placeholder="Is this still available?"
            />
            <button className="primary">Message seller</button>
          </form>
        ) : (
          <button className="primary" onClick={() => ask(true)}>
            Sign in to message seller
          </button>
        )}
        {!example && (mine || user?.admin) && (
          <button
            className="link"
            onClick={() =>
              confirm(
                "Remove this listing permanently from the marketplace?",
              ) && change("removed")
            }
          >
            Remove listing
          </button>
        )}
      </div>
    </section>
  );
}
