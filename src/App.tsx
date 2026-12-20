import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
import { computeStats, normalizeBoard, sortTickets, validateTicketInput, type Ticket, type Urgency } from "./lib/logic";
import { captureGlitch, sentryEnabled } from "./sentry";

type Actions = {
  create: (t: { title: string; detail: string; requester: string; urgency: Urgency }) => Promise<void>;
  claim: (id: string, helper: string) => Promise<void>;
  resolve: (id: string) => Promise<void>;
  reopen: (id: string) => Promise<void>;
  reportGlitch: (message: string) => Promise<boolean>; // true = also sent to Sentry
};

function BoardUI({ board, setBoard, tickets, actions, live }: {
  board: string; setBoard: (b: string) => void; tickets: Ticket[] | undefined;
  actions: Actions; live: boolean;
}) {
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [urgency, setUrgency] = useState<Urgency>("normal");
  const [msg, setMsg] = useState("");
  const now = Date.now();
  const sorted = useMemo(() => sortTickets(tickets ?? [], now), [tickets]); // eslint-disable-line
  const stats = computeStats(tickets ?? [], now);

  async function submit() {
    const err = validateTicketInput(title, name);
    if (err) { setMsg(err); return; }
    await actions.create({ title, detail, requester: name, urgency });
    setTitle(""); setDetail(""); setMsg("Request added to the queue.");
  }
  async function glitch() {
    const sent = await actions.reportGlitch(`Glitch reported on board ${board}`);
    setMsg(sent ? "Glitch sent to Sentry and logged on the board."
                : "Glitch logged on the board. Sentry is not configured yet (no DSN), so nothing was sent there.");
  }
  return (
    <main>
      <header>
        <h1>HelpQueue Live</h1>
        <p>One realtime queue for office hours, study groups and support desks. Everyone on the board sees requests, claims and resolutions update live — no refreshing, no “who is helping whom?” confusion.</p>
        <p className={live ? "badge live" : "badge demo"}>
          {live ? "● Live on Convex — updates in realtime" : "○ Local demo mode — set VITE_CONVEX_URL to go live on Convex"}
          {" · "}{sentryEnabled() ? "Sentry monitoring on" : "Sentry off (no DSN configured)"}
        </p>
      </header>

      <section className="card">
        <label>Board code <input value={board} onChange={e => setBoard(normalizeBoard(e.target.value))} /></label>
        <label>Your display name <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ada" /></label>
      </section>

      <section className="stats">
        <div><strong>{stats.open}</strong><span>open</span></div>
        <div><strong>{stats.claimed}</strong><span>being helped</span></div>
        <div><strong>{stats.resolved}</strong><span>resolved</span></div>
        <div><strong>{stats.avgWaitMin ?? "—"}</strong><span>avg wait (min)</span></div>
      </section>

      <section className="card">
        <h2>Ask for help</h2>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Short title, e.g. Stuck on Convex mutation" />
        <textarea value={detail} onChange={e => setDetail(e.target.value)} placeholder="What have you tried? (optional)" />
        <label>Urgency
          <select value={urgency} onChange={e => setUrgency(e.target.value as Urgency)}>
            <option value="low">Low</option><option value="normal">Normal</option>
            <option value="high">High</option><option value="urgent">Urgent</option>
          </select>
        </label>
        <button onClick={submit}>Add to queue</button>
        <button className="ghost" onClick={glitch}>Report a glitch</button>
        {msg && <p role="status">{msg}</p>}
      </section>

      <section>
        <h2>Queue — highest priority first</h2>
        {tickets === undefined ? <p>Loading…</p> : sorted.length === 0 ? <p>No requests yet. Add the first one above.</p> :
          sorted.map(t => (
            <article key={t._id} className={`ticket ${t.status}`}>
              <div>
                <strong>{t.title}</strong> <em>{t.urgency}</em> <span className="status">{t.status}</span>
                {t.detail && <p>{t.detail}</p>}
                <small>{t.requester} · {new Date(t.createdAt).toLocaleTimeString()}
                  {t.claimedBy ? ` · helper: ${t.claimedBy}` : ""}</small>
              </div>
              <div className="row">
                {t.status === "open" && <button onClick={() => actions.claim(t._id, name || "Helper")}>Claim</button>}
                {t.status !== "resolved" && <button onClick={() => actions.resolve(t._id)}>Resolve</button>}
                {t.status === "resolved" && <button className="ghost" onClick={() => actions.reopen(t._id)}>Reopen</button>}
              </div>
            </article>))}
      </section>
      <footer>Built with Convex (realtime database + functions) and Sentry (error monitoring). No account needed to use a board; display names only.</footer>
    </main>
  );
}

function ConvexBoard() {
  const [board, setBoard] = useState("demo");
  const tickets = useQuery(api.tickets.list, { board }) as Ticket[] | undefined;
  const create = useMutation(api.tickets.create);
  const claim = useMutation(api.tickets.claim);
  const resolve = useMutation(api.tickets.resolve);
  const reopen = useMutation(api.tickets.reopen);
  const report = useMutation(api.tickets.reportGlitch);
  const actions: Actions = {
    create: async t => { await create({ board, ...t }); },
    claim: async (id, helper) => { await claim({ id: id as Id<"tickets">, helper }); },
    resolve: async id => { await resolve({ id: id as Id<"tickets"> }); },
    reopen: async id => { await reopen({ id: id as Id<"tickets"> }); },
    reportGlitch: async message => { await report({ board, message }); return captureGlitch(message, board); },
  };
  return <BoardUI board={board} setBoard={setBoard} tickets={tickets} actions={actions} live />;
}

const seed: Ticket[] = [
  { _id: "seed-1", board: "demo", title: "Example: deploy preview is blank", detail: "Seed request shown only in local demo mode.", requester: "Example user", urgency: "high", status: "open", createdAt: Date.now() - 12 * 60000 },
];

function LocalBoard() {
  const [board, setBoard] = useState("demo");
  const [tickets, setTickets] = useState<Ticket[]>(seed);
  const patch = (id: string, p: Partial<Ticket>) => setTickets(ts => ts.map(t => t._id === id ? { ...t, ...p } : t));
  const actions: Actions = {
    create: async t => setTickets(ts => [...ts, { _id: `local-${Date.now()}`, board, ...t, status: "open", createdAt: Date.now() }]),
    claim: async (id, helper) => patch(id, { status: "claimed", claimedBy: helper }),
    resolve: async id => patch(id, { status: "resolved", resolvedAt: Date.now() }),
    reopen: async id => patch(id, { status: "open", claimedBy: undefined, resolvedAt: undefined }),
    reportGlitch: async message => captureGlitch(message, board),
  };
  return <BoardUI board={board} setBoard={setBoard} tickets={tickets.filter(t => t.board === board)} actions={actions} live={false} />;
}

export default function App() {
  return import.meta.env.VITE_CONVEX_URL ? <ConvexBoard /> : <LocalBoard />;
}
