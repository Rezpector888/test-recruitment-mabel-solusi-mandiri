import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { backendRequest, getAccessToken } from "@/lib/backend";
import { ModuleShell } from "../ui/module-shell";
import { EntityCreateDialog, EntityRowActions, type Entity } from "./entity-dialogs";
import { entitySegments, isEntitySegment } from "./segments";

export const metadata: Metadata = { title: "Entitas" };

export default function EntitiesPage({ searchParams }: PageProps<"/entities">) {
  return (
    <Suspense fallback={<p className="module-loading" role="status">Memuat daftar entitas…</p>}>
      <EntityDirectory searchParams={searchParams} />
    </Suspense>
  );
}

async function EntityDirectory({ searchParams }: Pick<PageProps<"/entities">, "searchParams">) {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search.trim() : "";
  const segment = isEntitySegment(params.segment) ? params.segment : "";
  const filters = new URLSearchParams();
  if (search) filters.set("search", search);
  if (segment) filters.set("segment", segment);
  const query = filters.toString();

  const response = await backendRequest(query ? `/entities?${query}` : "/entities", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response?.status === 401) redirect("/login");

  const data = response?.ok ? await response.json().catch(() => null) : null;
  const entities: Entity[] | null = Array.isArray(data) ? data : null;

  return (
    <ModuleShell activeModule="/entities">
      <div className="module-page-heading">
        <h1 id="entity-title">Daftar entitas</h1>
        <EntityCreateDialog />
      </div>
      <Form action="/entities" role="search" aria-label="Filter entitas" scroll={false}>
        <div className="module-filters" key={query}>
          <label className="form-field">
            <span>Cari entitas</span>
            <input
              type="search"
              name="search"
              defaultValue={search}
              placeholder="Nama, jenis, atau wilayah"
            />
          </label>
          <label className="form-field">
            <span>Segmen</span>
            <select name="segment" defaultValue={segment}>
              <option value="">Semua segmen</option>
              {entitySegments.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          <div className="module-form-actions">
            <button className="secondary-button" type="submit">Terapkan</button>
            {query && <Link className="text-link" href="/entities" scroll={false}>Reset</Link>}
          </div>
        </div>
      </Form>
      {entities ? (
        <div className="table-panel" role="region" aria-labelledby="entity-title" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Type</th>
                <th scope="col">Segment</th>
                <th scope="col">Region</th>
                <th scope="col">Is Master</th>
                <th scope="col" className="table-action">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {entities.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty-state">
                    {query ? "Tidak ada entitas yang cocok dengan filter." : "Belum ada entitas."}
                  </td>
                </tr>
              )}
              {entities.map((entity) => (
                <tr key={entity.id}>
                  <td className="entity-name">{entity.name}</td>
                  <td className="entity-type">{entity.type}</td>
                  <td className="entity-segment">{entity.segment}</td>
                  <td className="entity-region">{entity.region}</td>
                  <td className="entity-is-master">{entity.isMaster ? "true" : "false"}</td>
                  <td className="table-action">
                    <EntityRowActions entity={entity} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="message error-message" role="alert">
          Daftar entitas gagal dimuat. Muat ulang halaman untuk mencoba lagi.
        </p>
      )}
    </ModuleShell>
  );
}
