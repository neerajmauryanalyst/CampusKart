import { Heart, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useMarket } from "../context/Market";
import { api } from "../services/api";
import { money, age } from "../utils/items";
export default function Card({ item: i, saved }) {
  const { act } = useMarket();
  return (
    <article>
      <Link to={"/item/" + i.id}>
        <div className="photo">
          <img alt={i.title} src={i.photo} />
        </div>
        <div className="info">
          <div className="row">
            <strong>{money(i.price)}</strong>
            <small
              className={"badge " + (i.condition === "Like new" ? "mint" : "")}
            >
              {i.status === "available" ? i.condition : i.status}
            </small>
          </div>
          <h3>{i.title}</h3>
          <div className="row meta">
            <span>
              <MapPin size={14} />
              {i.location}
            </span>
            {i.status === "Sample" ? i.condition : age(i.created)}
          </div>
        </div>
      </Link>
      {i.status !== "removed" && i.status !== "Sample" && (
        <button
          className="heart"
          aria-label={saved ? "Unsave " + i.title : "Save " + i.title}
          onClick={() =>
            act(() => api.put("/saved/" + i.id + "?active=" + !saved))
          }
        >
          <Heart
            size={19}
            color={saved ? "#e84b3a" : "currentColor"}
            fill={saved ? "#e84b3a" : "none"}
          />
        </button>
      )}
    </article>
  );
}
