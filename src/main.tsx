import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SubjectApp } from "./SubjectApp";
import "./v7/v7.css";
import "./gaoshu/theme.css";
import "katex/dist/katex.min.css";
import "./v8/design.css";
import "./atlas/base.css";
import "./atlas/home.css";
import "./atlas/study.css";
import "./starlight/polar.css";
import "./starlight/lessons.css";
import "./starlight/layers.css";
import "./starlight/settings.css";
import "./starlight/cards.css";
import "./starlight/insights.css";
import "./fonts.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, staleTime: Infinity, refetchOnWindowFocus: false },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <SubjectApp />
    </QueryClientProvider>
  </StrictMode>,
);
