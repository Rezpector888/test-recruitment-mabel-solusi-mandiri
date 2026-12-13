"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { backendRequest, getAccessToken } from "@/lib/backend";
import { isEntitySegment } from "../entities/segments";
import { isActivityStatus, isVisitDate } from "./fields";

export async function createActivity(formData: FormData): Promise<string | null> {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const entityId = readText(formData.get("entity_id"));
  const segment = formData.get("segment");
  const visitDate = formData.get("visit_date");
  const status = formData.get("status") ?? "NOT_VISITED";
  const salesName = readText(formData.get("sales_name"));

  if (!entityId || !isEntitySegment(segment) || !isVisitDate(visitDate) || !isActivityStatus(status)) {
    return "Pilih entitas, segmen, dan status, lalu isi tanggal kunjungan yang valid.";
  }

  const response = await backendRequest("/activities", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      entity_id: entityId,
      segment,
      visit_date: visitDate,
      status,
      sales_name: salesName || null,
    }),
  });

  if (response?.status === 401) redirect("/login");
  if (response?.status === 400) return "Periksa kembali data aktivitas.";
  if (response?.status === 404) return "Entitas sudah tidak tersedia. Muat ulang halaman untuk memilih entitas lain.";
  if (!response?.ok) return "Aktivitas gagal disimpan. Coba lagi sebentar.";

  refresh();
  return null;
}

function readText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}
