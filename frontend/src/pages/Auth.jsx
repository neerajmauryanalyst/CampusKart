import { useState } from "react";
import { api, reason, session } from "../services/api";
import { useMarket } from "../context/Market";
import { Dialog } from "../components/Dialog";
export default function Auth() {
  const { ask } = useMarket();
  const [register, toggle] = useState(false),
    [error, fail] = useState(""),
    [busy, set] = useState(false);
  async function submit(e) {
    e.preventDefault();
    set(true);
    try {
      session(
        (
          await api.post(
            register ? "/auth/register" : "/auth/login",
            Object.fromEntries(new FormData(e.target)),
          )
        ).data,
      );
      ask(false);
    } catch (err) {
      fail(reason(err));
    } finally {
      set(false);
    }
  }
  return (
    <Dialog close={() => ask(false)}>
      <h2>{register ? "Create account" : "Welcome back"}</h2>
      <form onSubmit={submit}>
        {register && (
          <label>
            Full name
            <input required name="name" minLength={2} maxLength={60} />
          </label>
        )}
        <label>
          College email
          <input required name="email" type="email" />
        </label>
        <label>
          Password
          <input
            required
            name="password"
            type="password"
            minLength={10}
            maxLength={128}
            placeholder="At least 10 characters"
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {register ? "Create account" : "Sign in"}
        </button>
      </form>
      <button
        className="link mt-5"
        onClick={() => {
          toggle(!register);
          fail("");
        }}
      >
        {register
          ? "Already registered? Sign in"
          : "New to CampusKart? Create account"}
      </button>
    </Dialog>
  );
}
