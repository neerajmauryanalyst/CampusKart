import { useMarket } from "../context/Market";
import { useData } from "../hooks/useData";
import { api } from "../services/api";
import { Link } from "react-router-dom";
export default function Messages() {
  const { user, act } = useMarket(),
    { data = [], isPending, isError } = useData("/messages", true);
  const threads = new Map();
  for (const m of data) {
    const peer = m.sender === user.id ? m.recipient : m.sender;
    const key = m.listing + "-" + peer;
    if (!threads.has(key)) threads.set(key, { peer, list: [] });
    threads.get(key).list.push(m);
  }
  return (
    <div className="panel">
      <h2>Messages</h2>
      {!data.length && (
        <p className="mt-6">
          {isPending
            ? "Loading…"
            : isError
              ? "Couldn’t load messages"
              : "Message a seller to start a conversation."}
        </p>
      )}
      {[...threads]
        .sort((a, b) => b[1].list.at(-1).id - a[1].list.at(-1).id)
        .map(([key, { peer, list }]) => (
          <section className="thread" key={key}>
            <Link className="link" to={"/item/" + list[0].listing}>
              {list[0].title} · {list[0].peer}
            </Link>
            {list.map((m) => (
              <p className={user.id === m.sender ? "out" : ""} key={m.id}>
                {m.body}
              </p>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = e.target;
                act(
                  () =>
                    api.post("/items/" + list[0].listing + "/messages", {
                      recipient: peer,
                      body: f.elements.body.value,
                    }),
                  () => f.reset(),
                );
              }}
            >
              <input
                required
                maxLength={1000}
                name="body"
                placeholder="Write a reply"
              />
              <button className="dark">Send</button>
            </form>
          </section>
        ))}
    </div>
  );
}
