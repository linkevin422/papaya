"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useProfile } from "@/context/ProfileProvider";
import { getLatestRates } from "@/lib/rates";
import { convertAmount } from "@/lib/math";

type Flow = {
  id: string;
  name: string;
  created_at: string;
};

type Currency = {
  code: string;
  name: string;
  symbol: string | null;
};

type AnalyticsRow = {
  node_id: string;
  name: string;
  type: string;
  inflow: number;
  outflow: number;
  net: number;
  entry_count: number;
};

type RangeKey = "30d" | "90d" | "1y" | "10y";
type SortKey = "name" | "type" | "inflow" | "outflow" | "net" | "entry_count";
type SortDir = "asc" | "desc";
type TabKey = "all" | "pockets";

type EdgeRow = {
  id: string;
  source_id: string | null;
  target_id: string | null;
  type: string | null;
};

type EntryRow = {
  edge_id: string | null;
  entry_date: string | null;
  amount: string | number | null;
  original_amount: string | number | null;
  original_currency: string | null;
  converted_amount: string | number | null;
  converted_to: string | null;
};

const normalizeType = (t?: string | null) => (t || "").trim();

function toNumber(v: any) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function formatMoney(n: number, code: string, symbol?: string | null) {
  const s = n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (symbol) return `${symbol}${s}`;
  return `${code} ${s}`;
}

function startDateFor(range: RangeKey) {
  const d = new Date();
  const start = new Date(d);
  if (range === "30d") start.setDate(d.getDate() - 30);
  if (range === "90d") start.setDate(d.getDate() - 90);
  if (range === "1y") start.setFullYear(d.getFullYear() - 1);
  if (range === "10y") start.setFullYear(d.getFullYear() - 10);

  const yyyy = start.getFullYear();
  const mm = String(start.getMonth() + 1).padStart(2, "0");
  const dd = String(start.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function todayDate() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function AnalyticsPage() {
  const supabase = createClient();
  const { profile, loading: profileLoading } = useProfile();

  const [sessionReady, setSessionReady] = useState(false);

  const [flows, setFlows] = useState<Flow[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);

  const [flowId, setFlowId] = useState<string>("");
  const [range, setRange] = useState<RangeKey>("30d");
  const [currency, setCurrency] = useState<string>("");

  const [tab, setTab] = useState<TabKey>("all");

  const [rows, setRows] = useState<AnalyticsRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const [sortKey, setSortKey] = useState<SortKey>("net");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const selectedCurrency = useMemo(
    () => currencies.find((c) => c.code === currency),
    [currencies, currency]
  );

  const dateStart = useMemo(() => startDateFor(range), [range]);
  const dateEnd = useMemo(() => todayDate(), []);

  // session gate
  useEffect(() => {
    const run = async () => {
      const { data } = await supabase.auth.getSession();
      setSessionReady(Boolean(data.session));
      if (!data.session) {
        setFlows([]);
        setRows([]);
      }
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // default currency from profile
  useEffect(() => {
    if (profileLoading) return;
    if (!currency && profile?.master_currency)
      setCurrency(profile.master_currency);
  }, [profileLoading, profile?.master_currency, currency]);

  // currencies list (you can filter later if you want)
  useEffect(() => {
    const loadCurrencies = async () => {
      const { data, error } = await supabase
        .from("currencies")
        .select("code,name,symbol")
        .order("code", { ascending: true });

      if (error) return;
      setCurrencies((data ?? []) as Currency[]);
    };
    loadCurrencies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // flows list + auto-select
  useEffect(() => {
    const loadFlows = async () => {
      if (profileLoading) return;
      setLoading(true);
      setError("");
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const session = sessionData.session;
        if (!session) return;

        const { data, error } = await supabase
          .from("flows")
          .select("id,name,created_at")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        const list = (data ?? []) as Flow[];
        setFlows(list);
        if (!flowId && list.length) setFlowId(list[0].id);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load flows");
        setFlows([]);
      } finally {
        setLoading(false);
      }
    };

    loadFlows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileLoading]);

  // core load: client-side compute (fixes sign issues + enables proper currency switch)
  useEffect(() => {
    const load = async () => {
      if (!sessionReady) return;
      if (!flowId) return;
      if (!currency) return;
      if (!profile?.master_currency) return;

      setLoading(true);
      setError("");

      try {
        // 1) nodes in the flow
        const { data: nodesData, error: nodesErr } = await supabase
          .from("nodes")
          .select("id,name,type")
          .eq("flow_id", flowId);

        if (nodesErr) throw nodesErr;

        // 2) edges in the flow (we need source/target)
        const { data: edgesData, error: edgesErr } = await supabase
          .from("edges")
          .select("id,source_id,target_id,type")
          .eq("flow_id", flowId)
          .eq("excluded", false);

        if (edgesErr) throw edgesErr;

        const edges = ((edgesData ?? []) as EdgeRow[]).filter((e) => !!e.id);

        if (edges.length === 0) {
          const nextRows: AnalyticsRow[] = ((nodesData ?? []) as any[]).map(
            (n) => ({
              node_id: n.id,
              name: n.name,
              type: n.type || "Other",
              inflow: 0,
              outflow: 0,
              net: 0,
              entry_count: 0,
            })
          );
          setRows(nextRows);
          setLoading(false);
          return;
        }

        // 3) entries in date range for those edges
        const edgeIds = edges.map((e) => e.id);

        const { data: entriesData, error: entriesErr } = await supabase
          .from("edge_entries")
          .select(
            "edge_id,entry_date,amount,original_amount,original_currency,converted_amount,converted_to"
          )
          .in("edge_id", edgeIds)
          .gte("entry_date", dateStart)
          .lte("entry_date", dateEnd);

        if (entriesErr) throw entriesErr;

        const entries = (entriesData ?? []) as EntryRow[];

        // 4) rates for conversion if needed
        const rates = await getLatestRates();

        const masterCurrency = profile.master_currency;

        // 5) index edges
        const edgeById = new Map<string, EdgeRow>();
        for (const e of edges) edgeById.set(e.id, e);

        // 6) aggregate per node
        const agg = new Map<
          string,
          { inflow: number; outflow: number; entry_count: number }
        >();

        const add = (
          nodeId: string | null | undefined,
          kind: "inflow" | "outflow",
          amt: number
        ) => {
          if (!nodeId) return;
          if (!agg.has(nodeId))
            agg.set(nodeId, { inflow: 0, outflow: 0, entry_count: 0 });
          const obj = agg.get(nodeId)!;
          obj[kind] += amt;
        };

        const bumpCount = (nodeId: string | null | undefined) => {
          if (!nodeId) return;
          if (!agg.has(nodeId))
            agg.set(nodeId, { inflow: 0, outflow: 0, entry_count: 0 });
          agg.get(nodeId)!.entry_count += 1;
        };

        // conversion helper:
        // - prefer precomputed converted_amount if it's already in the selected currency
        // - else convert from original_amount/original_currency to selected currency using rates
        // - fallback: treat amount as in master currency then convert
        const toSelected = (row: EntryRow): number => {
          if (
            row.converted_to &&
            row.converted_to === currency &&
            row.converted_amount != null
          ) {
            return toNumber(row.converted_amount);
          }

          const srcAmt =
            row.original_amount != null ? row.original_amount : row.amount;
          const srcCur = row.original_currency ?? masterCurrency;

          const inMaster = convertAmount(
            toNumber(srcAmt),
            srcCur,
            masterCurrency,
            rates
          );
          const inSelected = convertAmount(
            inMaster,
            masterCurrency,
            currency,
            rates
          );
          return inSelected;
        };

        for (const en of entries) {
          const edgeId = en.edge_id || "";
          const edge = edgeById.get(edgeId);
          if (!edge) continue;

          const amt = toSelected(en);
          if (!Number.isFinite(amt) || amt === 0) continue;

          // Money direction rule:
          // - Source node "sends" money outflow
          // - Target node "receives" money inflow
          // Then UI can interpret depending on node type (All Nodes vs Pockets tab)
          add(edge.source_id, "outflow", Math.abs(amt));
          add(edge.target_id, "inflow", Math.abs(amt));

          bumpCount(edge.source_id);
          bumpCount(edge.target_id);
        }

        const nextRows: AnalyticsRow[] = ((nodesData ?? []) as any[]).map(
          (n) => {
            const a = agg.get(n.id) || {
              inflow: 0,
              outflow: 0,
              entry_count: 0,
            };
            const inflow = a.inflow;
            const outflow = a.outflow;
            const net = inflow - outflow;

            return {
              node_id: n.id,
              name: n.name,
              type: n.type || "Other",
              inflow,
              outflow,
              net,
              entry_count: a.entry_count,
            };
          }
        );

        setRows(nextRows);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load analytics");
        setRows([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [
    sessionReady,
    flowId,
    currency,
    dateStart,
    dateEnd,
    profile?.master_currency,
    supabase,
  ]);

  const isPocket = (t: string) => normalizeType(t) === "Pocket";

  // Tabs behavior:
  // - All Nodes: exclude pockets, and show "Net" as positive magnitude (so platforms don’t look “negative”)
  // - Pockets: show actual net (in - out), can be positive/negative
  const tabbedRows = useMemo(() => {
    if (tab === "pockets") return rows.filter((r) => isPocket(r.type));
    return rows.filter((r) => !isPocket(r.type));
  }, [rows, tab]);

  const displayRows = useMemo(() => {
    if (tab === "pockets") return tabbedRows;
    // All Nodes: make net magnitude, keep inflow/outflow as-is (they’re already abs)
    return tabbedRows.map((r) => ({
      ...r,
      net: Math.abs(r.net),
    }));
  }, [tabbedRows, tab]);

  const totals = useMemo(() => {
    const inflow = displayRows.reduce((a, r) => a + r.inflow, 0);
    const outflow = displayRows.reduce((a, r) => a + r.outflow, 0);
    const net = displayRows.reduce((a, r) => a + r.net, 0);
    return { inflow, outflow, net };
  }, [displayRows]);

  const sortedRows = useMemo(() => {
    const arr = [...displayRows];
    const dir = sortDir === "asc" ? 1 : -1;

    arr.sort((a, b) => {
      const av: any = (a as any)[sortKey];
      const bv: any = (b as any)[sortKey];

      if (sortKey === "name" || sortKey === "type") {
        return String(av).localeCompare(String(bv)) * dir;
      }
      return (toNumber(av) - toNumber(bv)) * dir;
    });

    return arr;
  }, [displayRows, sortKey, sortDir]);

  const maxAbsNet = useMemo(() => {
    const m = sortedRows.reduce((acc, r) => {
      const v = Math.abs(r.net);
      return v > acc ? v : acc;
    }, 0);
    return m || 1;
  }, [sortedRows]);

  const setSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" || key === "type" ? "asc" : "desc");
    }
  };

  if (!sessionReady) {
    return (
      <div className="mx-auto max-w-6xl p-4 md:p-8">
        <div className="rounded-xl bg-neutral-900 p-6">
          <div className="text-sm text-neutral-400">
            Please log in to view analytics.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl p-4 md:p-8">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Analytics</h1>
          <div className="mt-1 text-xs text-neutral-400">
            {dateStart} to {dateEnd}
          </div>
        </div>

        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          {/* Tabs */}
          <div className="flex items-center gap-1 rounded-xl bg-neutral-900 p-1 ring-1 ring-neutral-800">
            <button
              onClick={() => setTab("all")}
              className={`h-8 rounded-lg px-4 text-sm ${
                tab === "all"
                  ? "bg-neutral-700 text-neutral-100"
                  : "text-neutral-300 hover:bg-neutral-800"
              }`}
            >
              All Nodes
            </button>
            <button
              onClick={() => setTab("pockets")}
              className={`h-8 rounded-lg px-4 text-sm ${
                tab === "pockets"
                  ? "bg-neutral-700 text-neutral-100"
                  : "text-neutral-300 hover:bg-neutral-800"
              }`}
            >
              Pockets
            </button>
          </div>

          {/* Flow select */}
          <div className="flex items-center gap-2">
            <div className="text-xs text-neutral-400">Flow</div>
            <select
              value={flowId}
              onChange={(e) => setFlowId(e.target.value)}
              className="h-9 rounded-lg bg-neutral-900 px-3 text-sm text-neutral-100 outline-none ring-1 ring-neutral-800 focus:ring-neutral-600"
            >
              {flows.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          {/* Range select */}
          <div className="flex items-center gap-1 rounded-lg bg-neutral-900 p-1 ring-1 ring-neutral-800">
            {(
              [
                ["30d", "30D"],
                ["90d", "90D"],
                ["1y", "1Y"],
                ["10y", "10Y"],
              ] as Array<[RangeKey, string]>
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setRange(k)}
                className={`h-8 rounded-md px-3 text-sm ${
                  range === k
                    ? "bg-neutral-700 text-neutral-100"
                    : "text-neutral-300 hover:bg-neutral-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Currency select */}
          <div className="flex items-center gap-2">
            <div className="text-xs text-neutral-400">Currency</div>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="h-9 rounded-lg bg-neutral-900 px-3 text-sm text-neutral-100 outline-none ring-1 ring-neutral-800 focus:ring-neutral-600"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} {c.symbol ? `(${c.symbol})` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-xl bg-neutral-900 p-4 ring-1 ring-neutral-800">
          <div className="text-xs text-neutral-400">
            {tab === "pockets" ? "Received" : "Received"}
          </div>
          <div className="mt-1 text-lg font-semibold">
            {formatMoney(totals.inflow, currency, selectedCurrency?.symbol)}
          </div>
        </div>
        <div className="rounded-xl bg-neutral-900 p-4 ring-1 ring-neutral-800">
          <div className="text-xs text-neutral-400">
            {tab === "pockets" ? "Sent" : "Sent"}
          </div>
          <div className="mt-1 text-lg font-semibold">
            {formatMoney(totals.outflow, currency, selectedCurrency?.symbol)}
          </div>
        </div>
        <div className="rounded-xl bg-neutral-900 p-4 ring-1 ring-neutral-800">
          <div className="text-xs text-neutral-400">Net</div>
          <div className="mt-1 text-lg font-semibold">
            {formatMoney(totals.net, currency, selectedCurrency?.symbol)}
          </div>
        </div>
      </div>

      {/* Net by node */}
      <div className="mb-4 rounded-xl bg-neutral-900 p-4 ring-1 ring-neutral-800">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-sm font-medium">Net by node</div>
          <div className="text-xs text-neutral-400">Top 12 shown</div>
        </div>

        <div className="space-y-2">
          {sortedRows.slice(0, 12).map((r) => {
            const net = r.net;
            const w = Math.round((Math.abs(net) / maxAbsNet) * 100);
            return (
              <div key={r.node_id} className="flex items-center gap-3">
                <div className="w-40 truncate text-sm text-neutral-200">
                  {r.name}
                </div>
                <div className="flex-1">
                  <div className="h-3 rounded-full bg-neutral-800">
                    <div
                      className="h-3 rounded-full bg-emerald-500/70"
                      style={{ width: `${w}%` }}
                    />
                  </div>
                </div>
                <div className="w-36 text-right text-sm text-neutral-200">
                  {formatMoney(net, currency, selectedCurrency?.symbol)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-neutral-900 ring-1 ring-neutral-800">
        <div className="flex items-center justify-between border-b border-neutral-800 p-4">
          <div className="text-sm font-medium">Nodes</div>
          <div className="text-xs text-neutral-400">
            {loading ? "Loading..." : `${displayRows.length} rows`}
          </div>
        </div>

        {error ? (
          <div className="p-4 text-sm text-rose-300">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full text-sm">
              <thead className="text-left text-xs text-neutral-400">
                <tr className="border-b border-neutral-800">
                  <th
                    className="p-3 cursor-pointer"
                    onClick={() => setSort("name")}
                  >
                    Node
                  </th>
                  <th
                    className="p-3 cursor-pointer"
                    onClick={() => setSort("type")}
                  >
                    Type
                  </th>
                  <th
                    className="p-3 cursor-pointer text-right"
                    onClick={() => setSort("inflow")}
                  >
                    Inflow
                  </th>
                  <th
                    className="p-3 cursor-pointer text-right"
                    onClick={() => setSort("outflow")}
                  >
                    Outflow
                  </th>
                  <th
                    className="p-3 cursor-pointer text-right"
                    onClick={() => setSort("net")}
                  >
                    Net
                  </th>
                  <th
                    className="p-3 cursor-pointer text-right"
                    onClick={() => setSort("entry_count")}
                  >
                    Entries
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedRows.map((r) => (
                  <tr
                    key={r.node_id}
                    className="border-b border-neutral-800/60 hover:bg-neutral-800/40"
                  >
                    <td className="p-3 font-medium text-neutral-100">
                      {r.name}
                    </td>
                    <td className="p-3 text-neutral-300">{r.type}</td>
                    <td className="p-3 text-right text-neutral-100">
                      {formatMoney(
                        r.inflow,
                        currency,
                        selectedCurrency?.symbol
                      )}
                    </td>
                    <td className="p-3 text-right text-neutral-100">
                      {formatMoney(
                        r.outflow,
                        currency,
                        selectedCurrency?.symbol
                      )}
                    </td>
                    <td className="p-3 text-right font-semibold text-emerald-300">
                      {formatMoney(r.net, currency, selectedCurrency?.symbol)}
                    </td>
                    <td className="p-3 text-right text-neutral-300">
                      {r.entry_count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
