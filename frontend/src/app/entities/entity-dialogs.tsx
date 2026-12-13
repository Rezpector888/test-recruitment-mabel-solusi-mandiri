"use client";

import { useState } from "react";
import { FormDialog } from "../ui/form-dialog";
import { createEntity, deleteEntity, updateEntity } from "./actions";
import { entitySegments } from "./segments";

export type Entity = {
  id: string;
  name: string;
  type: string;
  segment: string;
  region: string;
  isMaster: boolean;
};

export function EntityCreateDialog() {
  return (
    <FormDialog
      title="Buat entitas"
      submitLabel="Simpan entitas"
      successMessage="Entitas berhasil dibuat."
      action={createEntity}
    >
      <EntityFormFields />
    </FormDialog>
  );
}

export function EntityRowActions({ entity }: { entity: Entity }) {
  return (
    <div className="table-row-actions">
      <FormDialog
        title="Edit entitas"
        iconTrigger={{ icon: "pencil", label: `Edit entitas ${entity.name}` }}
        submitLabel="Simpan perubahan"
        successMessage="Tersimpan."
        action={updateEntity.bind(null, entity.id)}
      >
        <EntityFormFields entity={entity} />
      </FormDialog>
      <FormDialog
        title="Hapus entitas"
        iconTrigger={{ icon: "trash", label: `Hapus entitas ${entity.name}` }}
        submitLabel="Hapus entitas"
        action={deleteEntity.bind(null, entity.id)}
      >
        <p>Hapus <strong>{entity.name}</strong>? Semua aktivitas terkait juga akan terhapus.</p>
      </FormDialog>
    </div>
  );
}

function EntityFormFields({ entity }: { entity?: Entity }) {
  const [fields, setFields] = useState({
    name: entity?.name ?? "",
    type: entity?.type ?? "",
    segment: entity?.segment ?? "",
    region: entity?.region ?? "",
    isMaster: String(entity?.isMaster ?? true),
  });

  return (
    <>
      <label className="form-field">
        <span>Nama entitas</span>
        <input
          name="name"
          value={fields.name}
          onChange={(event) => setFields({ ...fields, name: event.target.value })}
          required
        />
      </label>
      <label className="form-field">
        <span>Jenis</span>
        <input
          name="type"
          value={fields.type}
          onChange={(event) => setFields({ ...fields, type: event.target.value })}
          required
        />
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
        <span>Wilayah</span>
        <input
          name="region"
          value={fields.region}
          onChange={(event) => setFields({ ...fields, region: event.target.value })}
          required
        />
      </label>
      {entity && (
        <label className="form-field">
          <span>Entitas master</span>
          <select
            name="is_master"
            value={fields.isMaster}
            onChange={(event) => setFields({ ...fields, isMaster: event.target.value })}
          >
            <option value="true">Ya</option>
            <option value="false">Tidak</option>
          </select>
        </label>
      )}
    </>
  );
}
