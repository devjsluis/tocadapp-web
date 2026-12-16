"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/axios";

type Metrics = {
  total: number;
  verified: number;
  trial: number;
  trialExpired: number;
  manual: number;
  noAccess: number;
  paidCandidates: number;
  activated: number;
  five: number;
  trialActivated: number;
  gigTotal: number;
  distribution: number[];
  daily: { day: string; total: number }[];
};

function Metric({ label, value, detail }: { label: string; value: number; detail?: string }) {
  return (
    <Card className="gap-0 border-zinc-800 bg-zinc-900 p-5 text-white">
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
      {detail && <p className="mt-2 text-xs text-zinc-500">{detail}</p>}
    </Card>
  );
}

export default function MetricsPage() {
  const [period, setPeriod] = useState("30");
  const [data, setData] = useState<Metrics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api.get<Metrics>("/admin/metrics", { params: { period }, signal: controller.signal })
      .then(response => setData(response.data))
      .catch(() => {
        if (!controller.signal.aborted) setError("No se pudieron cargar las métricas. Verifica tus permisos o intenta de nuevo.");
      });
    return () => controller.abort();
  }, [period]);

  const distribution = ["0", "1", "2–4", "5–9", "10 o más"].map((label, index) => ({
    label,
    usuarios: data?.distribution[index] ?? 0,
  }));

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-widest text-purple-400">Administración</p>
        <h1 className="mt-1 text-3xl font-bold">Métricas de negocio</h1>
        <p className="mt-2 text-sm text-zinc-400">Usuarios, acceso y tocadas de TocadApp</p>
      </header>

      {error && <p role="alert" className="text-red-300">{error}</p>}
      {!data && !error && <p role="status" className="text-zinc-400">Cargando métricas…</p>}
      {data && (
        <>
          <section>
            <h2 className="mb-4 text-xl font-semibold">Usuarios y acceso</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Metric label="Usuarios registrados" value={data.total} />
              <Metric label="Correo verificado" value={data.verified} />
              <Metric label="Usuarios activos" value={data.total - data.noAccess} detail="Con acceso vigente; no mide actividad en la app." />
              <Metric label="Usuarios en prueba" value={data.trial} />
              <Metric label="Prueba vencida" value={data.trialExpired} detail="Incluye usuarios que ahora pueden tener otro acceso." />
              <Metric label="Acceso manual" value={data.manual} />
              <Metric label="Sin acceso" value={data.noAccess} />
              <Metric label="Suscripciones vigentes" value={data.paidCandidates} detail="Cifra provisional; incluye compras cuyo pago o entorno no se han confirmado." />
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-semibold">Tocadas</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Metric label="Con al menos una tocada" value={data.activated} />
              <Metric label="Con cinco o más tocadas" value={data.five} />
              <Metric label="En prueba con tocadas" value={data.trialActivated} />
              <Metric label="Tocadas registradas" value={data.gigTotal} />
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">Registros diarios</h2>
                <label className="text-sm text-zinc-400">
                  <span className="sr-only">Periodo de registros diarios</span>
                  <select value={period} onChange={event => { setError(""); setData(null); setPeriod(event.target.value); }} className="rounded-lg border border-zinc-700 bg-zinc-950 p-2 text-white">
                    <option value="7">Últimos 7 días</option>
                    <option value="30">Últimos 30 días</option>
                    <option value="90">Últimos 90 días</option>
                    <option value="all">Desde el inicio</option>
                  </select>
                </label>
              </div>
              <div className="mt-6 h-64">
                {data.daily.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.daily}>
                      <CartesianGrid stroke="#3f3f46" vertical={false} />
                      <XAxis dataKey="day" tick={{ fill: "#a1a1aa", fontSize: 11 }} minTickGap={20} />
                      <YAxis allowDecimals={false} tick={{ fill: "#a1a1aa" }} />
                      <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46" }} />
                      <Bar dataKey="total" name="Registros" fill="#a855f7" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <p className="text-sm text-zinc-500">No hay registros en este periodo.</p>}
              </div>
            </section>

            <section className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-900 p-5">
              <h2 className="text-xl font-semibold">Usuarios por cantidad de tocadas</h2>
              <div className="mt-6 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distribution}>
                    <CartesianGrid stroke="#3f3f46" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: "#a1a1aa", fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fill: "#a1a1aa" }} />
                    <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46" }} />
                    <Bar dataKey="usuarios" name="Usuarios" fill="#a855f7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
