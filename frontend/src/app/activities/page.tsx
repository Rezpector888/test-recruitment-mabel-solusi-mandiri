import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { backendRequest, getAccessToken } from "@/lib/backend";
import { entitySegments, isEntitySegment } from "../entities/segments";
import { ModuleShell } from "../ui/module-shell";
import { ActivityCreateDialog, ActivityRowActions, type Activity, type ActivityEntity } from "./activity-dialogs";
import { activityDateFormat, activityStatuses, isActivityStatus, isVisitDate } from "./fields";

export const metadata: Metadata = { title: "Aktivitas" };

export default function ActivitiesPage({ searchParams }: PageProps<"/activities">) {
  return (
    <Suspense fallback={<p className="module-loading" role="status">Memuat daftar aktivitas…</p>}>
      <ActivityDirectory searchParams={searchParams} />
    </Suspense>
  );
}

async function ActivityDirectory({ searchParams }: Pick<PageProps<"/activities">, "searchParams">) {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search.trim() : "";
  const segment = isEntitySegment(params.segment) ? params.segment : "";
  const status = isActivityStatus(params.status) ? params.status : "";
  const from = isVisitDate(params.from) ? params.from : "";
  const to = isVisitDate(params.to) ? params.to : "";
  const invalidRange = Boolean(from && to && from > to);

  const filters = new URLSearchParams();
  for (const [key, value] of Object.entries({ search, segment, status, from, to })) {
    if (value) filters.set(key, value);
  }
  const query = filters.toString();
  const headers = { Authorization: `Bearer ${token}` };

  const [activityResponse, entityResponse] = await Promise.all([
    invalidRange ? null : backendRequest(query ? `/activities?${query}` : "/activities", { headers }),
    backendRequest("/entities", { headers }),
  ]);
  if (activityResponse?.status === 401 || entityResponse?.status === 401) redirect("/login");

  const [activityData, entityData] = await Promise.all([
    activityResponse?.ok ? activityResponse.json().catch(() => null) : null,
    entityResponse?.ok ? entityResponse.json().catch(() => null) : null,
  ]);
  const activities: Activity[] | null = Array.isArray(activityData) ? activityData : null;
  const entities: ActivityEntity[] | null = Array.isArray(entityData) ? entityData : null;

  return (
    <ModuleShell activeModule="/activities">
      <div className="module-page-heading">
        <h1 id="activity-title">Daftar aktivitas</h1>
        <ActivityCreateDialog entities={entities} />
      </div>
      <Form action="/activities" role="search" aria-label="Filter aktivitas" scroll={false}>
        <div className="module-filters activity-filters" key={query}>
          <label className="form-field">
            <span>Cari aktivitas</span>
            <input
              type="search"
              name="search"
              defaultValue={search}
              placeholder="Nama entitas atau sales"
            />
          </label>
          <label className="form-field">
            <span>Segmen</span>
            <select name="segment" defaultValue={segment}>
              <option value="">Semua segmen</option>
              {entitySegments.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          <label className="form-field">
            <span>Status</span>
            <select name="status" defaultValue={status}>
              <option value="">Semua status</option>
              {Object.entries(activityStatuses).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>Dari tanggal</span>
            <input type="date" name="from" defaultValue={from} />
          </label>
          <label className="form-field">
            <span>Sampai tanggal</span>
            <input type="date" name="to" defaultValue={to} />
          </label>
          <div className="module-form-actions">
            <button className="secondary-button" type="submit">Terapkan</button>
            {query && <Link className="text-link" href="/activities" scroll={false}>Reset</Link>}
          </div>
        </div>
      </Form>
      {invalidRange ? (
        <p className="message error-message" role="alert">
          Tanggal akhir harus sama dengan atau setelah tanggal mulai.
        </p>
      ) : activities ? (
        <div className="table-panel" role="region" aria-labelledby="activity-title" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Entitas</th>
                <th scope="col">Status</th>
                <th scope="col">Segmen</th>
                <th scope="col">Wilayah</th>
                <th scope="col">Tanggal kunjungan</th>
                <th scope="col">Nama sales</th>
                <th scope="col" className="table-action">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {activities.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty-state">
                    {query ? "Tidak ada aktivitas yang cocok dengan filter." : "Belum ada aktivitas."}
                  </td>
                </tr>
              )}
              {activities.map((activity) => (
                <tr key={activity.id}>
                  <td>{activity.entity.name}</td>
                  <td>{activityStatuses[activity.status]}</td>
                  <td>{activity.segment}</td>
                  <td>{activity.entity.region}</td>
                  <td>
                    <time dateTime={activity.visitDate}>{activityDateFormat.format(new Date(activity.visitDate))}</time>
                  </td>
                  <td>{activity.salesName || "—"}</td>
                  <td className="table-action">
                    <ActivityRowActions activity={activity} entities={entities} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="message error-message" role="alert">
          Daftar aktivitas gagal dimuat. Muat ulang halaman untuk mencoba lagi.
        </p>
      )}
    </ModuleShell>
  );
}
