"use client";

import { useState } from "react";
import { CreateDialog } from "../ui/create-dialog";
import { createEntity } from "./actions";
import { entitySegments } from "./segments";

export function EntityCreateDialog() {
  return (
    <CreateDialog
      title="Buat entitas"
      submitLabel="Simpan entitas"
      successMessage="Entitas berhasil dibuat."
      createAction={createEntity}
    >
      <EntityFormFields />
    </CreateDialog>
  );
}

function EntityFormFields() {
  const [fields, setFields] = useState({ name: "", type: "", segment: "", region: "" });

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
    </>
  );
}
