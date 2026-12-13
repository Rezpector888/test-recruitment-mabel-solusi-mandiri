"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { backendRequest, getAccessToken } from "@/lib/backend";
import { isEntitySegment } from "./segments";

export async function createEntity(formData: FormData): Promise<string | null> {
  return saveEntity(formData);
}

export async function updateEntity(id: string, formData: FormData): Promise<string | null> {
  if (typeof id !== "string" || !id.trim()) return "Entitas tidak ditemukan.";
  return saveEntity(formData, id);
}

export async function deleteEntity(id: string): Promise<string | null> {
  if (typeof id !== "string" || !id.trim()) return "Entitas tidak ditemukan.";
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const response = await backendRequest(`/entities/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response?.status === 401) redirect("/login");
  if (!response?.ok && response?.status !== 404) return "Entitas gagal dihapus. Coba lagi sebentar.";

  refresh();
  return null;
}

async function saveEntity(formData: FormData, id?: string): Promise<string | null> {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const segment = formData.get("segment");
  const isMaster = id ? formData.get("is_master") : "true";
  const values = {
    name: readText(formData.get("name")),
    type: readText(formData.get("type")),
    region: readText(formData.get("region")),
    segment: isEntitySegment(segment) ? segment : "",
  };

  if (!values.name || !values.type || !values.region || !values.segment) {
    return "Isi nama, jenis, wilayah, dan pilih segmen yang valid.";
  }
  if (isMaster !== "true" && isMaster !== "false") {
    return "Pilih status entitas master yang valid.";
  }

  const response = await backendRequest(id ? `/entities/${encodeURIComponent(id)}` : "/entities", {
    method: id ? "PATCH" : "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ...values, is_master: isMaster === "true" }),
  });

  if (response?.status === 401) redirect("/login");
  if (response?.status === 400) return "Periksa kembali data entitas.";
  if (response?.status === 404 && id) return "Entitas sudah tidak tersedia. Muat ulang halaman untuk melihat daftar terbaru.";
  if (response?.status === 409) return "Entitas dengan data yang sama sudah ada.";
  if (!response?.ok) return "Entitas gagal disimpan. Coba lagi sebentar.";

  refresh();
  return null;
}

function readText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}
