import { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Columns3,
  List,
  Menu,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { code, locations, priorities, team } from "../shared/workspace.js";
import { request } from "./api.js";
import Blueprint from "./components/Blueprint.jsx";
import Sidebar from "./components/Sidebar.jsx";
import { Avatar, Board, Metrics, OrderList } from "./components/OrderBoard.jsx";
import OrderEditor from "./components/OrderEditor.jsx";
import "./styles.css";

const emptyFilters = { owner: "", priority: "" };

function App() {
  const [orders, setOrders] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState("Work orders");
  const [location, setLocation] = useState("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [mode, setMode] = useState("Board");
  const [editor, setEditor] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [notice, setNotice] = useState("");
  const filterPanel = useRef(null);
  const filterButton = useRef(null);
  const refresh = useCallback(async () => {
    setError("");
    setReady(false);
    try {
      setOrders(await request("/orders"));
      setReady(true);
    } catch (err) {
      setError(err.message);
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3800);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (!filterOpen) return;
    const dismiss = (event) => {
      if (!filterPanel.current?.contains(event.target)) setFilterOpen(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") {
        setFilterOpen(false);
        filterButton.current?.focus();
      }
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [filterOpen]);
  function navigate(nextPage, place = "", owner = "") {
    setPage(nextPage);
    setLocation(place);
    setSearch("");
    setFilters({ priority: "", owner });
    setFilterOpen(false);
    setMobile(false);
    window.scrollTo({ top: 0 });
  }
  const heading = location || page;
  useEffect(() => {
    document.title = "Fieldwork · " + heading;
  }, [heading]);
  function add(status = "Open") {
    setEditor({
      title: "",
      description: "",
      location: location || locations[0],
      category: "General",
      owner: filters.owner === "Unassigned" ? "" : filters.owner,
      priority: filters.priority || "Medium",
      status,
    });
  }
  function saved(result, editing) {
    setOrders((previous) =>
      [result, ...previous.filter((o) => o._id !== result._id)].sort(
        (a, b) => b.number - a.number,
      ),
    );
    setEditor(null);
    setNotice(code(result.number) + (editing ? " updated" : " created"));
  }
  const scoped = orders.filter((o) => !location || o.location === location);
  const query = search.trim().toLowerCase();
  const visible = scoped.filter(
    (o) =>
      (!filters.priority || o.priority === filters.priority) &&
      (!filters.owner ||
        (filters.owner === "Unassigned"
          ? !o.owner
          : filters.owner === o.owner)) &&
      [
        o.title,
        o.description,
        code(o.number),
        o.location,
        o.category,
        o.owner,
      ].some((v) => v.toLowerCase().includes(query)),
  );
  const filterCount =
    Number(Boolean(filters.priority)) + Number(Boolean(filters.owner));
  const reset = () => {
    setSearch("");
    setFilters(emptyFilters);
  };
  const workPage = page === "Work orders";
  return (
    <div className="shell">
      <Sidebar
        {...{ page, location, navigate, mobile }}
        close={() => setMobile(false)}
      />
      <main>
        <header className="topbar">
          <button
            className="icon-button mobile-only"
            onClick={() => setMobile(true)}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
          <span>Workspace</span>
          <ChevronRight size={13} />
          <strong>{heading}</strong>
          <span className="system">
            <i className={ready ? "online" : ""} />
            {error
              ? "Connection issue"
              : ready
                ? "Workspace online"
                : "Connecting"}
          </span>
        </header>
        <div className="main-content">
          <section className="hero">
            <div className="hero-content">
              <div className="hero-label">
                <span />
                Facilities operations
              </div>
              <h1>{heading}</h1>
              <p>
                {workPage
                  ? location
                    ? "Track maintenance and repairs in this space."
                    : "Track, assign, and resolve maintenance requests."
                  : "Find your team and their assigned work orders."}
              </p>
              {workPage && (
                <button
                  className="hero-button"
                  disabled={!ready}
                  onClick={() => add()}
                >
                  <Plus size={16} />
                  New work order
                </button>
              )}
            </div>
            <Blueprint />
          </section>
          {workPage && <Metrics orders={scoped} ready={ready} />}
          {error ? (
            <div className="state error" role="alert">
              {error}
              <button className="outline" onClick={refresh}>
                Retry
              </button>
            </div>
          ) : !ready ? (
            <div className="state" role="status">
              Loading work orders…
            </div>
          ) : workPage ? (
            <>
              <div className="board-heading">
                <div>
                  <h2>Order board</h2>
                  <span className="total-count">{visible.length}</span>
                </div>
                <div className="switch" aria-label="Work order view">
                  {[
                    ["Board", Columns3],
                    ["List", List],
                  ].map(([name, Icon]) => (
                    <button
                      key={name}
                      aria-pressed={name === mode}
                      onClick={() => setMode(name)}
                    >
                      <Icon size={14} />
                      {name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="toolbar">
                <label className="search">
                  <Search size={16} />
                  <input
                    aria-label="Search work orders"
                    placeholder="Search work orders..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {search && (
                    <button
                      aria-label="Clear search"
                      onClick={() => setSearch("")}
                    >
                      <X size={14} />
                    </button>
                  )}
                </label>
                <div className="filter-wrap" ref={filterPanel}>
                  <button
                    className="outline filter-button"
                    ref={filterButton}
                    aria-expanded={filterOpen}
                    onClick={() => setFilterOpen(!filterOpen)}
                  >
                    <SlidersHorizontal size={15} />
                    Filters
                    {filterCount ? (
                      <b>{filterCount}</b>
                    ) : (
                      <ChevronDown size={13} />
                    )}
                  </button>
                  {filterOpen && (
                    <div className="filters">
                      <div>
                        <label htmlFor="filter-priority">Priority</label>
                        <select
                          id="filter-priority"
                          value={filters.priority}
                          onChange={(e) =>
                            setFilters({ ...filters, priority: e.target.value })
                          }
                        >
                          <option value="">All priorities</option>
                          {priorities.map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="filter-owner">Owner</label>
                        <select
                          id="filter-owner"
                          value={filters.owner}
                          onChange={(e) =>
                            setFilters({ ...filters, owner: e.target.value })
                          }
                        >
                          <option value="">All owners</option>
                          {["Unassigned", ...team.map((v) => v.name)].map(
                            (v) => (
                              <option key={v}>{v}</option>
                            ),
                          )}
                        </select>
                      </div>
                      <button
                        className="text-button"
                        onClick={() => setFilters(emptyFilters)}
                      >
                        Reset filters
                      </button>
                    </div>
                  )}
                </div>
              </div>
              {filterCount > 0 && (
                <div className="chips">
                  {Object.entries(filters)
                    .filter(([, v]) => v)
                    .map(([key, v]) => (
                      <button
                        key={key}
                        onClick={() => setFilters({ ...filters, [key]: "" })}
                      >
                        {v}
                        <X size={12} />
                      </button>
                    ))}
                </div>
              )}
              {!visible.length && (query || filterCount) ? (
                <div className="state">
                  <Search size={23} />
                  <h3>No matching work orders</h3>
                  <button className="outline" onClick={reset}>
                    Clear search and filters
                  </button>
                </div>
              ) : mode === "Board" ? (
                <Board orders={visible} edit={setEditor} add={add} />
              ) : visible.length ? (
                <OrderList orders={visible} edit={setEditor} />
              ) : (
                <div className="state">
                  No work orders yet
                  <button className="outline" onClick={() => add()}>
                    Create the first order
                  </button>
                </div>
              )}
            </>
          ) : (
            <section className="team-grid">
              {team.map((person) => (
                <article className="team-card" key={person.name}>
                  <Avatar name={person.name} />
                  <h2>{person.name}</h2>
                  <p>{person.role}</p>
                  <button
                    className="text-button"
                    onClick={() => navigate("Work orders", "", person.name)}
                  >
                    {orders.filter((o) => o.owner === person.name).length}{" "}
                    assigned orders
                    <ArrowRight size={14} />
                  </button>
                </article>
              ))}
            </section>
          )}
        </div>
      </main>
      {editor && (
        <OrderEditor
          initial={editor}
          saved={saved}
          close={() => setEditor(null)}
          refresh={refresh}
        />
      )}
      {notice && (
        <div className="toast" role="status">
          <Check size={16} />
          {notice}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
