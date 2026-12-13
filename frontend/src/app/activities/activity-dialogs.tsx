"use client";

import { useState } from "react";
import { entitySegments } from "../entities/segments";
import { FormDialog } from "../ui/form-dialog";
import { createActivity, deleteActivity, updateActivity } from "./actions";
import { activityDateFormat, activityStatuses, isActivityStatus, type ActivityStatus } from "./fields";

export type ActivityEntity = {
  id: string;
  name: string;
  type: string;
  segment: string;
  region: string;
};

export type Activity = {
  id: string;
  entity: ActivityEntity;
  status: ActivityStatus;
  segment: string;
  salesName: string | null;
  visitDate: string;
};

export function ActivityCreateDialog({ entities }: { entities: ActivityEntity[] | null }) {
  return (
    <FormDialog
      title="Buat aktivitas"
      submitLabel="Simpan aktivitas"
      successMessage="Aktivitas berhasil dibuat."
      action={createActivity}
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
    </FormDialog>
  );
}

export function ActivityRowActions({
  activity,
  entities,
}: {
  activity: Activity;
  entities: ActivityEntity[] | null;
}) {
  const options = entities?.some((entity) => entity.id === activity.entity.id)
    ? entities
    : [activity.entity, ...(entities ?? [])];

  return (
    <div className="table-row-actions">
      <FormDialog
        title="Edit aktivitas"
        iconTrigger={{ icon: "pencil", label: `Edit aktivitas ${activity.entity.name}` }}
        submitLabel="Simpan perubahan"
        successMessage="Tersimpan."
        action={updateActivity.bind(null, activity.id)}
      >
        <ActivityFormFields entities={options} activity={activity} />
      </FormDialog>
      <FormDialog
        title="Hapus aktivitas"
        iconTrigger={{ icon: "trash", label: `Hapus aktivitas ${activity.entity.name}` }}
        submitLabel="Hapus aktivitas"
        action={deleteActivity.bind(null, activity.id)}
      >
        <p>
          Hapus aktivitas untuk <strong>{activity.entity.name}</strong> pada{" "}
          <time dateTime={activity.visitDate}>{activityDateFormat.format(new Date(activity.visitDate))}</time>?
        </p>
      </FormDialog>
    </div>
  );
}

function ActivityFormFields({
  entities,
  activity,
}: {
  entities: ActivityEntity[];
  activity?: Activity;
}) {
  const [fields, setFields] = useState({
    entityId: activity?.entity.id ?? "",
    segment: activity?.segment ?? "",
    visitDate: activity?.visitDate.slice(0, 10) ?? "",
    status: activity?.status ?? "NOT_VISITED",
    salesName: activity?.salesName ?? "",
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
          onChange={(event) => {
            const status = event.target.value;
            if (isActivityStatus(status)) setFields({ ...fields, status });
          }}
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
