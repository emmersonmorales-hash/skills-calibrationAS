"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { NewLocationInput } from "@/lib/types";
import { LOCATION_CATEGORIES, LOCATION_GROUPS } from "@/lib/types";

type AddLocationModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: NewLocationInput) => void;
  pending?: boolean;
  defaultWorkspaceId: string;
};

const GROUP_NONE = "— None —";

/**
 * "Add location" modal: scrim + dialog with the 7 fields from the design
 * export. Presentational — it never touches the data layer; the assembled
 * NewLocationInput is handed back through onSubmit. Closes on scrim click,
 * the close/cancel buttons, or Escape.
 */
export function AddLocationModal({ open, onClose, onSubmit, pending = false, defaultWorkspaceId }: AddLocationModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [group, setGroup] = useState(GROUP_NONE);

  // Close on Escape while open.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const base: NewLocationInput = {
      name: name.trim(),
      category,
      phone: phone.trim(),
      address: address.trim(),
      workspaceId: defaultWorkspaceId,
    };
    // Only attach `group` when a real group is chosen (exactOptionalPropertyTypes).
    const input: NewLocationInput = group === GROUP_NONE ? base : { ...base, group };
    onSubmit(input);
  }

  return (
    <div
      className="scrim is-open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form className="modal" onSubmit={handleSubmit}>
        <header className="modal-head">
          <div>
            <h2 id="add-title">Add location</h2>
            <div className="sub">Match the Google Business Profile and we&apos;ll pre-fill NAP, category, and the geo-grid origin.</div>
          </div>
          <button className="modal-close" type="button" id="close-add" aria-label="Close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <div className="modal-body">
          <div className="field">
            <label htmlFor="f-gmb">Google Maps URL or business name</label>
            <input id="f-gmb" type="text" placeholder="https://maps.google.com/…  or  'TriStar Built Houston'" />
            <div className="hint">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <line x1="12" y1="8" x2="12" y2="13" />
                <circle cx="12" cy="16.5" r="1" fill="currentColor" />
              </svg>
              We&apos;ll match the Google Business Profile and pre-fill NAP.
            </div>
          </div>

          <div className="field">
            <label htmlFor="f-name">Business name</label>
            <input
              id="f-name"
              type="text"
              placeholder="e.g. TriStar Built"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="field field-row">
            <div>
              <label htmlFor="f-cat">Primary category</label>
              <select id="f-cat" value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">Select category…</option>
                {LOCATION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="f-phone">Phone</label>
              <input
                id="f-phone"
                type="tel"
                placeholder="(713) 555-0148"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="f-addr">Address</label>
            <input
              id="f-addr"
              type="text"
              placeholder="Street, City, State, ZIP"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
            />
          </div>

          <div className="field field-row">
            <div>
              <label htmlFor="f-ws">Workspace</label>
              <select id="f-ws" value={defaultWorkspaceId} disabled>
                <option value={defaultWorkspaceId}>Authority Solutions</option>
              </select>
            </div>
            <div>
              <label htmlFor="f-grp">Group</label>
              <select id="f-grp" value={group} onChange={(event) => setGroup(event.target.value)}>
                <option value={GROUP_NONE}>{GROUP_NONE}</option>
                {LOCATION_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <footer className="modal-foot">
          <button className="btn btn-ghost" type="button" id="cancel-add" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit" disabled={pending}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            {pending ? "Adding…" : "Add location"}
          </button>
        </footer>
      </form>
    </div>
  );
}
