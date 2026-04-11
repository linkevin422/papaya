"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useProfile } from "@/context/ProfileProvider";
import { useLanguage } from "@/context/LanguageProvider";
import { getLatestRates } from "@/lib/rates";
import { convertAmount } from "@/lib/math";
import { exportExcelWorkbook } from "@/lib/exporters";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChartColumn,
  CircleDollarSign,
  Coins,
  Download,
  Globe2,
  Landmark,
  TrendingUp,
} from "lucide-react";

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

type RangeKey = "1d" | "5d" | "1m" | "6m" | "ytd" | "1y" | "max";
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

type TimelinePoint = {
  label: string;
  inflow: number;
  outflow: number;
  net: number;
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

function formatDateKey(date: Date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function startDateFor(range: RangeKey) {
  const d = new Date();
  const start = new Date(d);
  if (range === "1d") start.setDate(d.getDate() - 1);
  if (range === "5d") start.setDate(d.getDate() - 5);
  if (range === "1m") start.setMonth(d.getMonth() - 1);
  if (range === "6m") start.setMonth(d.getMonth() - 6);
  if (range === "ytd") return `${d.getFullYear()}-01-01`;
  if (range === "1y") start.setFullYear(d.getFullYear() - 1);
  if (range === "max") return null;
  return formatDateKey(start);
}

function todayDate() {
  const d = new Date();
  return formatDateKey(d);
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function diffDays(a: Date, b: Date) {
  return Math.max(
    1,
    Math.round(
      (startOfDay(a).getTime() - startOfDay(b).getTime()) / (1000 * 60 * 60 * 24)
    )
  );
}

function shortDate(date: Date, lang: string) {
  return new Intl.DateTimeFormat(lang === "zh_tw" ? "zh-TW" : "en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function monthDate(date: Date, lang: string) {
  return new Intl.DateTimeFormat(lang === "zh_tw" ? "zh-TW" : "en-US", {
    month: "short",
    year: "2-digit",
  }).format(date);
}

function clampPercent(value: number, total: number) {
  if (!total) return 0;
  return Math.max(6, Math.round((value / total) * 100));
}

function slugifyFilename(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AnalyticsPage() {
  const supabase = createClient();
  const { profile, loading: profileLoading } = useProfile();
  const { t, lang } = useLanguage();

  const [sessionReady, setSessionReady] = useState(false);

  const [flows, setFlows] = useState<Flow[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [nodes, setNodes] = useState<Array<{ id: string; name: string; type: string }>>([]);
  const [edges, setEdges] = useState<EdgeRow[]>([]);
  const [entries, setEntries] = useState<EntryRow[]>([]);

  const [flowId, setFlowId] = useState<string>("");
  const [range, setRange] = useState<RangeKey>("1m");
  const [currency, setCurrency] = useState<string>("");

  const [tab, setTab] = useState<TabKey>("all");

  const [rows, setRows] = useState<AnalyticsRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const [sortKey, setSortKey] = useState<SortKey>("net");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [rates, setRates] = useState<Record<string, number>>({});

  const selectedCurrency = useMemo(
    () => currencies.find((c) => c.code === currency),
    [currencies, currency]
  );

  const dateStart = useMemo(() => startDateFor(range), [range]);
  const dateEnd = todayDate();
  const rangeOptions = useMemo(
    () =>
      [
        ["1d", t("analytics_range_1d")],
        ["5d", t("analytics_range_5d")],
        ["1m", t("analytics_range_1m")],
        ["6m", t("analytics_range_6m")],
        ["ytd", t("analytics_range_ytd")],
        ["1y", t("analytics_range_1y")],
        ["max", t("analytics_range_max")],
      ] as Array<[RangeKey, string]>,
    [t]
  );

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

  useEffect(() => {
    const loadRates = async () => {
      const latest = await getLatestRates();
      setRates(latest);
    };
    loadRates();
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
        setError(e?.message ?? t("analytics_error_load_flows"));
        setFlows([]);
      } finally {
        setLoading(false);
      }
    };

    loadFlows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileLoading]);

  // core load: fetch raw flow data once, derive analytics client-side
  useEffect(() => {
    const load = async () => {
      if (!sessionReady) return;
      if (!flowId) return;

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

        const nextEdges = ((edgesData ?? []) as EdgeRow[]).filter((e) => !!e.id);
        const nextNodes = ((nodesData ?? []) as any[]).map((n) => ({
          id: n.id,
          name: n.name,
          type: n.type || "Other",
        }));

        setNodes(nextNodes);
        setEdges(nextEdges);

        if (nextEdges.length === 0) {
          setEntries([]);
          setRows([]);
          setLoading(false);
          return;
        }

        // 3) entries in date range for those edges
        const edgeIds = nextEdges.map((e) => e.id);

        const { data: entriesData, error: entriesErr } = await supabase
          .from("edge_entries")
          .select(
            "edge_id,entry_date,amount,original_amount,original_currency,converted_amount,converted_to"
          )
          .in("edge_id", edgeIds);

        if (entriesErr) throw entriesErr;
        setEntries((entriesData ?? []) as EntryRow[]);
      } catch (e: any) {
        setError(e?.message ?? t("analytics_error_load"));
        setRows([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [
    sessionReady,
    flowId,
    supabase,
    t,
  ]);

  const safeRates = useMemo(() => {
    const master = profile?.master_currency || "USD";
    return {
      ...rates,
      [master]: 1,
      ...(currency ? { [currency]: rates[currency] ?? (currency === master ? 1 : rates[currency]) } : {}),
    };
  }, [rates, profile?.master_currency, currency]);

  const allDatedEntries = useMemo(() => {
    return entries
      .filter((row) => row.entry_date)
      .map((row) => ({
        ...row,
        parsedDate: new Date(row.entry_date as string),
      }))
      .filter((row) => !isNaN(row.parsedDate.getTime()));
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (!dateStart) return allDatedEntries;
    const start = new Date(dateStart);
    const end = new Date(dateEnd);
    return allDatedEntries.filter(
      (row) => row.parsedDate >= startOfDay(start) && row.parsedDate <= end
    );
  }, [allDatedEntries, dateStart, dateEnd]);

  const previousEntries = useMemo(() => {
    if (!dateStart) return [];
    const start = new Date(dateStart);
    const end = new Date(dateEnd);
    const days = diffDays(end, start);
    const prevEnd = addDays(start, -1);
    const prevStart = addDays(prevEnd, -days);
    return allDatedEntries.filter(
      (row) => row.parsedDate >= startOfDay(prevStart) && row.parsedDate <= prevEnd
    );
  }, [allDatedEntries, dateStart, dateEnd]);

  useEffect(() => {
    if (!currency || !profile?.master_currency) return;

    const edgeById = new Map<string, EdgeRow>();
    for (const edge of edges) edgeById.set(edge.id, edge);

    const convertEntry = (row: EntryRow): number => {
      const masterCurrency = profile.master_currency || "USD";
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
      const amount = toNumber(srcAmt);

      if (srcCur === currency) return amount;

      const inMaster =
        srcCur === masterCurrency
          ? amount
          : convertAmount(amount, srcCur, masterCurrency, safeRates);
      const inSelected =
        currency === masterCurrency
          ? inMaster
          : convertAmount(inMaster, masterCurrency, currency, safeRates);

      return Number.isFinite(inSelected) ? inSelected : 0;
    };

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
      if (!agg.has(nodeId)) {
        agg.set(nodeId, { inflow: 0, outflow: 0, entry_count: 0 });
      }
      agg.get(nodeId)![kind] += amt;
    };

    const bumpCount = (nodeId: string | null | undefined) => {
      if (!nodeId) return;
      if (!agg.has(nodeId)) {
        agg.set(nodeId, { inflow: 0, outflow: 0, entry_count: 0 });
      }
      agg.get(nodeId)!.entry_count += 1;
    };

    for (const entry of filteredEntries) {
      const edge = edgeById.get(entry.edge_id || "");
      if (!edge) continue;
      const amount = Math.abs(convertEntry(entry));
      if (!Number.isFinite(amount) || amount === 0) continue;

      add(edge.source_id, "outflow", amount);
      add(edge.target_id, "inflow", amount);
      bumpCount(edge.source_id);
      bumpCount(edge.target_id);
    }

    const nextRows: AnalyticsRow[] = nodes.map((node) => {
      const record = agg.get(node.id) || {
        inflow: 0,
        outflow: 0,
        entry_count: 0,
      };
      return {
        node_id: node.id,
        name: node.name,
        type: node.type,
        inflow: record.inflow,
        outflow: record.outflow,
        net: record.inflow - record.outflow,
        entry_count: record.entry_count,
      };
    });

    setRows(nextRows);
  }, [currency, edges, filteredEntries, nodes, profile?.master_currency, safeRates]);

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

  const previousTotals = useMemo(() => {
    if (!currency || !profile?.master_currency) return { inflow: 0, outflow: 0, net: 0 };
    const edgeById = new Map<string, EdgeRow>();
    for (const edge of edges) edgeById.set(edge.id, edge);

    const nodeById = new Map<string, { type: string }>();
    for (const node of nodes) nodeById.set(node.id, { type: node.type });

    const convertEntry = (row: EntryRow): number => {
      const masterCurrency = profile.master_currency || "USD";
      const srcAmt =
        row.original_amount != null ? row.original_amount : row.amount;
      const srcCur = row.original_currency ?? masterCurrency;
      const amount = toNumber(srcAmt);

      if (srcCur === currency) return amount;
      const inMaster =
        srcCur === masterCurrency
          ? amount
          : convertAmount(amount, srcCur, masterCurrency, safeRates);
      const inSelected =
        currency === masterCurrency
          ? inMaster
          : convertAmount(inMaster, masterCurrency, currency, safeRates);
      return Number.isFinite(inSelected) ? inSelected : 0;
    };

    let inflow = 0;
    let outflow = 0;

    for (const entry of previousEntries) {
      const edge = edgeById.get(entry.edge_id || "");
      if (!edge) continue;
      const amount = Math.abs(convertEntry(entry));
      if (!Number.isFinite(amount) || amount === 0) continue;

      const sourcePocket = !!edge.source_id && isPocket(nodeById.get(edge.source_id)?.type || "");
      const targetPocket = !!edge.target_id && isPocket(nodeById.get(edge.target_id)?.type || "");

      if (tab === "pockets") {
        if (targetPocket) inflow += amount;
        if (sourcePocket) outflow += amount;
      } else {
        if (!targetPocket) inflow += amount;
        if (!sourcePocket) outflow += amount;
      }
    }

    return { inflow, outflow, net: tab === "pockets" ? inflow - outflow : Math.abs(inflow - outflow) };
  }, [currency, edges, nodes, previousEntries, profile?.master_currency, safeRates, tab]);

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

  const timeline = useMemo(() => {
    if (!currency || !profile?.master_currency) return [] as TimelinePoint[];
    const bucketByLabel = new Map<string, TimelinePoint>();
    const edgeById = new Map<string, EdgeRow>();
    const nodeById = new Map<string, { type: string }>();
    for (const edge of edges) edgeById.set(edge.id, edge);
    for (const node of nodes) nodeById.set(node.id, { type: node.type });

    const convertEntry = (row: EntryRow): number => {
      const masterCurrency = profile.master_currency || "USD";
      const srcAmt =
        row.original_amount != null ? row.original_amount : row.amount;
      const srcCur = row.original_currency ?? masterCurrency;
      const amount = toNumber(srcAmt);

      if (srcCur === currency) return amount;
      const inMaster =
        srcCur === masterCurrency
          ? amount
          : convertAmount(amount, srcCur, masterCurrency, safeRates);
      const inSelected =
        currency === masterCurrency
          ? inMaster
          : convertAmount(inMaster, masterCurrency, currency, safeRates);
      return Number.isFinite(inSelected) ? inSelected : 0;
    };

    const useMonthlyBuckets = range === "1y" || range === "max" || range === "ytd" || range === "6m";

    for (const entry of filteredEntries) {
      const edge = edgeById.get(entry.edge_id || "");
      if (!edge) continue;
      const amount = Math.abs(convertEntry(entry));
      if (!Number.isFinite(amount) || amount === 0) continue;
      const date = (entry as any).parsedDate as Date;
      const label = useMonthlyBuckets
        ? monthDate(date, lang)
        : shortDate(date, lang);

      if (!bucketByLabel.has(label)) {
        bucketByLabel.set(label, { label, inflow: 0, outflow: 0, net: 0 });
      }
      const bucket = bucketByLabel.get(label)!;

      const sourcePocket = !!edge.source_id && isPocket(nodeById.get(edge.source_id)?.type || "");
      const targetPocket = !!edge.target_id && isPocket(nodeById.get(edge.target_id)?.type || "");

      if (tab === "pockets") {
        if (targetPocket) bucket.inflow += amount;
        if (sourcePocket) bucket.outflow += amount;
      } else {
        if (!targetPocket) bucket.inflow += amount;
        if (!sourcePocket) bucket.outflow += amount;
      }
      bucket.net = tab === "pockets"
        ? bucket.inflow - bucket.outflow
        : Math.abs(bucket.inflow - bucket.outflow);
    }

    return Array.from(bucketByLabel.values());
  }, [currency, edges, filteredEntries, lang, nodes, profile?.master_currency, range, safeRates, tab]);

  const chartPath = useMemo(() => {
    if (timeline.length === 0) return { line: "", area: "", max: 1, min: 0 };
    const values = timeline.map((point) => point.net);
    const max = Math.max(...values, 0);
    const min = Math.min(...values, 0);
    const width = 100;
    const height = 100;
    const spread = max - min || 1;

    const points = timeline.map((point, index) => {
      const x = timeline.length === 1 ? 0 : (index / (timeline.length - 1)) * width;
      const y = height - ((point.net - min) / spread) * height;
      return `${x},${y}`;
    });

    const line = `M ${points.join(" L ")}`;
    const area = `${line} L ${width},${height} L 0,${height} Z`;
    return { line, area, max, min };
  }, [timeline]);

  const topNode = sortedRows[0];
  const activeNodeCount = displayRows.filter((row) => row.entry_count > 0).length;
  const totalEntries = displayRows.reduce((sum, row) => sum + row.entry_count, 0);
  const averageNet =
    timeline.length > 0
      ? timeline.reduce((sum, point) => sum + point.net, 0) / timeline.length
      : 0;
  const deltaNet = totals.net - previousTotals.net;
  const deltaPercent =
    previousTotals.net !== 0 ? (deltaNet / Math.abs(previousTotals.net)) * 100 : null;
  const flowName = flows.find((flow) => flow.id === flowId)?.name || t("analytics_unknown_flow");

  const setSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" || key === "type" ? "asc" : "desc");
    }
  };

  const handleExportExcel = () => {
    const filenameBase = slugifyFilename(flowName || "analytics");
    const summaryRows = [
      { metric: t("analytics_flow"), value: flowName },
      { metric: t("analytics_range_label"), value: `${dateStart ?? t("analytics_range_max")} - ${dateEnd}` },
      { metric: t("analytics_currency"), value: currency },
      { metric: t("analytics_tab_label"), value: tab === "pockets" ? t("analytics_tab_pockets") : t("analytics_tab_all") },
      { metric: t("analytics_received"), value: totals.inflow },
      { metric: t("analytics_sent"), value: totals.outflow },
      { metric: t("analytics_net"), value: totals.net },
      { metric: t("analytics_average_net"), value: averageNet },
      { metric: t("analytics_active_nodes"), value: activeNodeCount },
      { metric: t("analytics_entry_count"), value: totalEntries },
    ];

    const nodeRows = sortedRows.map((row) => ({
      node: row.name,
      type: row.type,
      inflow: Number(row.inflow.toFixed(2)),
      outflow: Number(row.outflow.toFixed(2)),
      net: Number(row.net.toFixed(2)),
      entries: row.entry_count,
    }));

    const timelineRows = timeline.map((point) => ({
      label: point.label,
      inflow: Number(point.inflow.toFixed(2)),
      outflow: Number(point.outflow.toFixed(2)),
      net: Number(point.net.toFixed(2)),
    }));

    exportExcelWorkbook(
      [
        {
          name: "Summary",
          columns: [
            { key: "metric", label: "Metric" },
            { key: "value", label: "Value" },
          ],
          rows: summaryRows,
        },
        {
          name: "Nodes",
          columns: [
            { key: "node", label: t("analytics_col_node") },
            { key: "type", label: t("analytics_col_type") },
            { key: "inflow", label: t("analytics_col_inflow") },
            { key: "outflow", label: t("analytics_col_outflow") },
            { key: "net", label: t("analytics_col_net") },
            { key: "entries", label: t("analytics_col_entries") },
          ],
          rows: nodeRows,
        },
        {
          name: "Timeline",
          columns: [
            { key: "label", label: t("analytics_timeline_label") },
            { key: "inflow", label: t("analytics_col_inflow") },
            { key: "outflow", label: t("analytics_col_outflow") },
            { key: "net", label: t("analytics_col_net") },
          ],
          rows: timelineRows,
        },
      ],
      `${filenameBase || "analytics"}-analytics.xls`
    );
  };

  if (!sessionReady) {
    return (
      <div className="mx-auto max-w-7xl p-4 md:p-8">
        <div className="rounded-3xl border border-white/10 bg-neutral-900 p-6">
          <div className="text-sm text-neutral-400">{t("analytics_login_required")}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
      <section className="rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_28%),linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01))] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.24)] md:p-6">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.28em] text-white/35">
              {t("analytics")}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
              {t("analytics_title")}
            </h1>
            <p className="mt-2 text-sm leading-6 text-white/55">
              {t("analytics_copy")}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/25 px-3 py-2 text-xs text-white/55">
              <ChartColumn className="h-3.5 w-3.5" />
              {flowName} · {dateStart ?? t("analytics_range_max")} - {dateEnd}
            </div>
          </div>

          <div className="flex flex-col gap-3 xl:items-end">
            <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-end">
              <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/30 p-1">
                <button
                  onClick={() => setTab("all")}
                  className={`rounded-full px-4 py-2 text-sm transition ${
                    tab === "all"
                      ? "bg-white text-black"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  {t("analytics_tab_all")}
                </button>
                <button
                  onClick={() => setTab("pockets")}
                  className={`rounded-full px-4 py-2 text-sm transition ${
                    tab === "pockets"
                      ? "bg-white text-black"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  {t("analytics_tab_pockets")}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-white/40">{t("analytics_flow")}</span>
                <select
                  value={flowId}
                  onChange={(e) => setFlowId(e.target.value)}
                  className="h-11 rounded-2xl border border-white/10 bg-black/30 px-4 text-sm text-white outline-none transition focus:border-white/20"
                >
                  {flows.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-white/40">{t("analytics_currency")}</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="h-11 rounded-2xl border border-white/10 bg-black/30 px-4 text-sm text-white outline-none transition focus:border-white/20"
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} {c.symbol ? `(${c.symbol})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleExportExcel}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 text-sm text-white/80 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!flowId || loading}
              >
                <Download className="h-4 w-4" />
                {t("analytics_export_excel")}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {rangeOptions.map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setRange(key)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    range === key
                      ? "border-sky-400/50 bg-sky-400/12 text-sky-200"
                      : "border-white/10 bg-black/20 text-white/60 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5">
          <div className="flex items-center gap-2 text-sm text-white/45">
            <ArrowDownLeft className="h-4 w-4" />
            {t("analytics_received")}
          </div>
          <div className="mt-4 text-3xl font-semibold text-white">
            {formatMoney(totals.inflow, currency, selectedCurrency?.symbol)}
          </div>
          <div className="mt-2 text-xs text-white/42">
            {t("analytics_summary_hint_received")}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5">
          <div className="flex items-center gap-2 text-sm text-white/45">
            <ArrowUpRight className="h-4 w-4" />
            {t("analytics_sent")}
          </div>
          <div className="mt-4 text-3xl font-semibold text-white">
            {formatMoney(totals.outflow, currency, selectedCurrency?.symbol)}
          </div>
          <div className="mt-2 text-xs text-white/42">
            {t("analytics_summary_hint_sent")}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5">
          <div className="flex items-center gap-2 text-sm text-white/45">
            <TrendingUp className="h-4 w-4" />
            {t("analytics_net")}
          </div>
          <div className="mt-4 text-3xl font-semibold text-white">
            {formatMoney(totals.net, currency, selectedCurrency?.symbol)}
          </div>
          <div className="mt-2 text-xs text-white/42">
            {deltaPercent == null
              ? t("analytics_no_previous_period")
              : `${deltaPercent >= 0 ? "+" : ""}${deltaPercent.toFixed(1)}% ${t(
                  "analytics_vs_previous"
                )}`}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5">
          <div className="flex items-center gap-2 text-sm text-white/45">
            <Coins className="h-4 w-4" />
            {t("analytics_average_net")}
          </div>
          <div className="mt-4 text-3xl font-semibold text-white">
            {formatMoney(averageNet, currency, selectedCurrency?.symbol)}
          </div>
          <div className="mt-2 text-xs text-white/42">
            {t("analytics_average_hint")}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_360px]">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-5 md:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-white">
                {t("analytics_trend_title")}
              </h2>
              <p className="mt-1 text-sm text-white/45">
                {t("analytics_trend_copy")}
              </p>
            </div>
            <div className="text-xs text-white/40">
              {timeline.length} {t("analytics_points")}
            </div>
          </div>

          <div className="mt-6 rounded-[1.75rem] border border-white/10 bg-black/20 p-4">
            {timeline.length > 0 ? (
              <>
                <div className="h-64">
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
                    <defs>
                      <linearGradient id="analyticsArea" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="rgba(96,165,250,0.45)" />
                        <stop offset="100%" stopColor="rgba(96,165,250,0.02)" />
                      </linearGradient>
                    </defs>
                    <path d={chartPath.area} fill="url(#analyticsArea)" />
                    <path
                      d={chartPath.line}
                      fill="none"
                      stroke="rgb(125 211 252)"
                      strokeWidth="2"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>
                <div className="mt-4 flex justify-between gap-2 overflow-hidden text-xs text-white/40">
                  {timeline.map((point) => (
                    <span key={point.label} className="truncate">
                      {point.label}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex h-64 items-center justify-center text-sm text-white/45">
                {t("analytics_empty_chart")}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-5">
            <h2 className="text-xl font-semibold tracking-tight text-white">
              {t("analytics_highlights_title")}
            </h2>
            <div className="mt-5 space-y-3">
              <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                <div className="flex items-center gap-2 text-sm text-white/45">
                  <CircleDollarSign className="h-4 w-4" />
                  {t("analytics_top_node")}
                </div>
                <div className="mt-3 text-lg font-semibold text-white">
                  {topNode?.name || t("analytics_no_data")}
                </div>
                <div className="mt-1 text-sm text-white/45">
                  {topNode
                    ? formatMoney(topNode.net, currency, selectedCurrency?.symbol)
                    : t("analytics_no_data")}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                <div className="flex items-center gap-2 text-sm text-white/45">
                  <Landmark className="h-4 w-4" />
                  {t("analytics_active_nodes")}
                </div>
                <div className="mt-3 text-lg font-semibold text-white">
                  {activeNodeCount}
                </div>
                <div className="mt-1 text-sm text-white/45">
                  {t("analytics_active_nodes_copy")}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                <div className="flex items-center gap-2 text-sm text-white/45">
                  <Globe2 className="h-4 w-4" />
                  {t("analytics_entry_count")}
                </div>
                <div className="mt-3 text-lg font-semibold text-white">
                  {totalEntries}
                </div>
                <div className="mt-1 text-sm text-white/45">
                  {t("analytics_entry_count_copy")}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold tracking-tight text-white">
                {t("analytics_rank_title")}
              </h2>
              <div className="text-xs text-white/40">
                {t("analytics_top_shown", { count: "8" })}
              </div>
            </div>

            <div className="space-y-3">
              {sortedRows.slice(0, 8).map((r) => {
                const net = Math.abs(r.net);
                const width = clampPercent(net, maxAbsNet);
                return (
                  <div key={r.node_id}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div className="truncate text-sm text-white/85">{r.name}</div>
                      <div className="text-sm text-white/55">
                        {formatMoney(r.net, currency, selectedCurrency?.symbol)}
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-white/6">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.02]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 md:px-6">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-white">
              {t("analytics_table_title")}
            </h2>
            <p className="mt-1 text-sm text-white/42">
              {t("analytics_table_copy")}
            </p>
          </div>
          <div className="text-xs text-white/40">
            {loading ? t("analytics_loading") : t("analytics_rows", { count: String(displayRows.length) })}
          </div>
        </div>

        {error ? (
          <div className="p-6 text-sm text-rose-300">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[920px] w-full text-sm">
              <thead className="text-left text-xs text-white/40">
                <tr className="border-b border-white/10">
                  <th className="p-4 cursor-pointer" onClick={() => setSort("name")}>
                    {t("analytics_col_node")}
                  </th>
                  <th className="p-4 cursor-pointer" onClick={() => setSort("type")}>
                    {t("analytics_col_type")}
                  </th>
                  <th className="p-4 cursor-pointer text-right" onClick={() => setSort("inflow")}>
                    {t("analytics_col_inflow")}
                  </th>
                  <th className="p-4 cursor-pointer text-right" onClick={() => setSort("outflow")}>
                    {t("analytics_col_outflow")}
                  </th>
                  <th className="p-4 cursor-pointer text-right" onClick={() => setSort("net")}>
                    {t("analytics_col_net")}
                  </th>
                  <th className="p-4 cursor-pointer text-right" onClick={() => setSort("entry_count")}>
                    {t("analytics_col_entries")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedRows.map((r) => (
                  <tr
                    key={r.node_id}
                    className="border-b border-white/6 transition hover:bg-white/[0.03]"
                  >
                    <td className="p-4 font-medium text-white">{r.name}</td>
                    <td className="p-4 text-white/55">{r.type}</td>
                    <td className="p-4 text-right text-white/82">
                      {formatMoney(r.inflow, currency, selectedCurrency?.symbol)}
                    </td>
                    <td className="p-4 text-right text-white/82">
                      {formatMoney(r.outflow, currency, selectedCurrency?.symbol)}
                    </td>
                    <td className="p-4 text-right font-semibold text-emerald-300">
                      {formatMoney(r.net, currency, selectedCurrency?.symbol)}
                    </td>
                    <td className="p-4 text-right text-white/55">{r.entry_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
