import { localLab } from "./lib/mode";
import { Feed } from "./components/Feed";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { FastForward } from "lucide-react";
import { Account } from "./components/Account";
import { auth } from "./lib/auth";
import "./style.css";
const root = document.getElementById("root");
if (!root) throw new Error("Thiếu #root");
createRoot(root).render(
  <StrictMode>
    <header>
      <nav>
        <strong>
          <FastForward fill="currentColor" />
          Replay
        </strong>
        {localLab ? <span>LOCAL</span> : !auth && <span>DEMO</span>}
        <Account />
      </nav>
    </header>
    <main>
      <Feed />
    </main>
  </StrictMode>,
);
