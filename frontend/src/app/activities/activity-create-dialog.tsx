"use client";

import { useState } from "react";
import { entitySegments } from "../entities/segments";
import { CreateDialog } from "../ui/create-dialog";
import { createActivity } from "./actions";
import { activityStatuses } from "./fields";

export type ActivityEntity = {
  id: string;
  name: string;
  type: string;
  segment: string;
  region: string;
};

export function ActivityCreateDialog({ entities }: { entities: ActivityEntity[] | null }) {
  return (
    <CreateDialog
      title="Buat aktivitas"
      submitLabel="Simpan aktivitas"
      successMessage="Aktivitas berhasil dibuat."
      createAction={createActivity}
      canSubmit={Boolean(entities?.length)}
    >
      {entities?.length ? (
        <ActivityFormFields entities={entities} />
      ) : (
        <p className="message error-message">
          {entities
            ? "Tambahkan entitas di modul Entitas terlebih dahulu."
            : "Daftar entitas gagal dimuat. Muat ulang halaman untuk mencoba lagi."}
        </p>
      )}
    </CreateDialog>
  );
}

function ActivityFormFields({ entities }: { entities: ActivityEntity[] }) {
  const [fields, setFields] = useState({
    entityId: "",
    segment: "",
    visitDate: "",
    status: "NOT_VISITED",
    salesName: "",
  });

  return (
    <>
      <label className="form-field">
        <span>Entitas</span>
        <select
          name="entity_id"
          value={fields.entityId}
          onChange={(event) => {
            const entityId = event.target.value;
            const entity = entities.find((item) => item.id === entityId);
            setFields({ ...fields, entityId, segment: entity?.segment ?? "" });
          }}
          required
        >
          <option value="" disabled>Pilih entitas</option>
          {entities.map((entity) => (
            <option key={entity.id} value={entity.id}>
              {entity.name} · {entity.segment} · {entity.type} · {entity.region}
            </option>
          ))}
        </select>
      </label>
      <label className="form-field">
        <span>Segmen</span>
        <select
          name="segment"
          value={fields.segment}
          onChange={(event) => setFields({ ...fields, segment: event.target.value })}
          required
        >
          <option value="" disabled>Pilih segmen</option>
          {entitySegments.map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
      <label className="form-field">
        <span>Tanggal kunjungan</span>
        <input
          type="date"
          name="visit_date"
          value={fields.visitDate}
          onChange={(event) => setFields({ ...fields, visitDate: event.target.value })}
          required
        />
      </label>
      <label className="form-field">
        <span>Status</span>
        <select
          name="status"
          value={fields.status}
          onChange={(event) => setFields({ ...fields, status: event.target.value })}
          required
        >
          {Object.entries(activityStatuses).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <label className="form-field">
        <span>Nama sales (opsional)</span>
        <input
          name="sales_name"
          value={fields.salesName}
          onChange={(event) => setFields({ ...fields, salesName: event.target.value })}
        />
      </label>
    </>
  );
}
