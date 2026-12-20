import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Market } from "./context/Market";
import App from "./routes/App";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/manrope";
import "./styles/main.css";
const cache = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 15000 } },
});
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={cache}>
    <BrowserRouter>
      <Market>
        <App />
      </Market>
    </BrowserRouter>
  </QueryClientProvider>,
);
