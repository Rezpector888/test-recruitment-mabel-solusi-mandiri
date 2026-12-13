"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { backendRequest, getAccessToken } from "@/lib/backend";
import { isEntitySegment } from "./segments";

export async function createEntity(formData: FormData): Promise<string | null> {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const segment = formData.get("segment");
  const values = {
    name: readText(formData.get("name")),
    type: readText(formData.get("type")),
    region: readText(formData.get("region")),
    segment: isEntitySegment(segment) ? segment : "",
  };

  if (!values.name || !values.type || !values.region || !values.segment) {
    return "Isi nama, jenis, wilayah, dan pilih segmen yang valid.";
  }

  const response = await backendRequest("/entities", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ...values, is_master: true }),
  });

  if (response?.status === 401) redirect("/login");
  if (response?.status === 400) return "Periksa kembali data entitas.";
  if (response?.status === 409) return "Entitas dengan data yang sama sudah ada.";
  if (!response?.ok) return "Entitas gagal disimpan. Coba lagi sebentar.";

  refresh();
  return null;
}

function readText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}
