import { Table } from "./components/Table";
import { startMonitoring } from "./lib/observability";
import { localLab } from "./lib/mode";
import { Feed } from "./components/Feed";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { FastForward } from "lucide-react";
import { Account } from "./components/Account";
import { auth } from "./lib/auth";
import "./style.css";
startMonitoring();
const table = new URLSearchParams(location.search).get("view") === "table";
if (table) document.title = "Replay · Man Dan FC";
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
        <a href={table ? "./" : "?view=table"}>
          {table ? "Bảng tin" : "Man Dan FC"}
        </a>
        <Account />
      </nav>
    </header>
    <main>{table ? <Table /> : <Feed />}</main>
  </StrictMode>,
);
