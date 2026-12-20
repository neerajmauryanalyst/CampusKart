import { useData } from "../hooks/useData";
import { estimate } from "../utils/estimate";
import { money } from "../utils/items";
export default function PriceHint({ product }) {
  const { data = [] } = useData("/items");
  if (!product || product.title.length < 3) return null;
  const result = estimate(
    product.title,
    product.category,
    product.condition,
    data,
  );
  if (!result) return <small>No similar listings in this category yet.</small>;
  return (
    <details className="text-sm bg-orange-50 p-3 rounded-lg">
      <summary className="cursor-pointer">
        Suggested price <b>{money(result.price)}</b> · {result.matches.length}{" "}
        similar {result.matches.length === 1 ? "listing" : "listings"}
      </summary>
      <p className="my-2">
        Based on current asking prices. Compare condition before choosing your
        own price.
      </p>
      {result.matches.map((m) => (
        <p key={m.id}>
          {m.title} · {m.condition} · {money(m.price)}
        </p>
      ))}
    </details>
  );
}
