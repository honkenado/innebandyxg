"use client";

import { FormEvent, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  teamId: string;
  onCreated?: () => void;
};

type BulkRow = {
  id: number;
  jerseyNumber: string;
  firstName: string;
  lastName: string;
  position: string;
};

const POSITION_OPTIONS = [
  { value: "Back", label: "Back" },
  { value: "Center", label: "Center" },
  { value: "Forward", label: "Forward" },
  { value: "Målvakt", label: "Målvakt" },
] as const;

const DEFAULT_BULK_ROWS = 25;

function createEmptyBulkRows(count = DEFAULT_BULK_ROWS): BulkRow[] {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    jerseyNumber: "",
    firstName: "",
    lastName: "",
    position: "",
  }));
}

export default function AddPlayerForm({ teamId, onCreated }: Props) {
  const supabase = createClient();

  const [mode, setMode] = useState<"single" | "bulk">("single");

  const [jerseyNumber, setJerseyNumber] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [position, setPosition] = useState("");

  const [bulkRows, setBulkRows] = useState<BulkRow[]>(createEmptyBulkRows());

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const displayName = useMemo(() => {
    return `${firstName.trim()} ${lastName.trim()}`
      .replace(/\s+/g, " ")
      .trim();
  }, [firstName, lastName]);

  async function handleSingleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Du måste vara inloggad.");

      if (!firstName.trim()) throw new Error("Ange förnamn.");
      if (!lastName.trim()) throw new Error("Ange efternamn.");
      if (!position) throw new Error("Välj position.");

      const parsedNumber =
        jerseyNumber.trim() === "" ? null : Number(jerseyNumber.trim());

      if (jerseyNumber.trim() !== "" && Number.isNaN(parsedNumber)) {
        throw new Error("Tröjnummer måste vara ett nummer.");
      }

      const { error } = await supabase.from("players").insert({
        team_id: teamId,
        display_name: displayName,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        jersey_number: parsedNumber,
        position,
        is_active: true,
      });

      if (error) throw error;

      setJerseyNumber("");
      setFirstName("");
      setLastName("");
      setPosition("");
      setSuccessMessage("Spelaren lades till.");
      onCreated?.();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte lägga till spelaren."
      );
    } finally {
      setSaving(false);
    }
  }

  function updateBulkRow(id: number, key: keyof BulkRow, value: string) {
    setBulkRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [key]: value } : row))
    );
  }

  async function handleBulkSave() {
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Du måste vara inloggad.");

      const filledRows = bulkRows.filter(
        (row) =>
          row.jerseyNumber.trim() ||
          row.firstName.trim() ||
          row.lastName.trim() ||
          row.position.trim()
      );

      if (filledRows.length === 0) {
        throw new Error("Fyll i minst en rad innan du sparar.");
      }

      const errors: string[] = [];
      const payload: Array<{
        team_id: string;
        display_name: string;
        first_name: string;
        last_name: string;
        jersey_number: number | null;
        position: string;
        is_active: boolean;
      }> = [];

      for (const row of filledRows) {
        if (!row.firstName.trim()) {
          errors.push(`Rad ${row.id}: förnamn saknas.`);
          continue;
        }

        if (!row.lastName.trim()) {
          errors.push(`Rad ${row.id}: efternamn saknas.`);
          continue;
        }

        if (!row.position.trim()) {
          errors.push(`Rad ${row.id}: position saknas.`);
          continue;
        }

        const parsedNumber =
          row.jerseyNumber.trim() === "" ? null : Number(row.jerseyNumber.trim());

        if (row.jerseyNumber.trim() !== "" && Number.isNaN(parsedNumber)) {
          errors.push(`Rad ${row.id}: tröjnummer måste vara ett nummer.`);
          continue;
        }

        const display_name = `${row.firstName.trim()} ${row.lastName.trim()}`
          .replace(/\s+/g, " ")
          .trim();

        payload.push({
          team_id: teamId,
          display_name,
          first_name: row.firstName.trim(),
          last_name: row.lastName.trim(),
          jersey_number: parsedNumber,
          position: row.position.trim(),
          is_active: true,
        });
      }

      if (errors.length > 0) {
        throw new Error(errors.join(" "));
      }

      const { error } = await supabase.from("players").insert(payload);

      if (error) throw error;

      setBulkRows(createEmptyBulkRows());
      setSuccessMessage(`${payload.length} spelare lades till.`);
      onCreated?.();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte massimportera spelare."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fb-card p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[var(--fb-text)]">
            Lägg till spelare
          </h2>
          <p className="mt-1 text-sm fb-muted">
            Enkel registrering eller massimport i tabell.
          </p>
        </div>

        <div className="fb-panel flex p-1">
          <button
            type="button"
            onClick={() => {
              setMode("single");
              setErrorMessage("");
              setSuccessMessage("");
            }}
            className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
              mode === "single"
                ? "bg-[var(--fb-blue)] text-[#04111d] shadow-[var(--fb-shadow-blue)]"
                : "text-white/70 hover:text-white"
            }`}
          >
            En spelare
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("bulk");
              setErrorMessage("");
              setSuccessMessage("");
            }}
            className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
              mode === "bulk"
                ? "bg-[var(--fb-orange)] text-[#1f0b00] shadow-[var(--fb-shadow-orange)]"
                : "text-white/70 hover:text-white"
            }`}
          >
            Massimport
          </button>
        </div>
      </div>

      {mode === "single" ? (
        <form onSubmit={handleSingleSubmit} className="mt-5 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tröjnummer">
              <input
                value={jerseyNumber}
                onChange={(e) => setJerseyNumber(e.target.value)}
                inputMode="numeric"
                className="fb-input"
                placeholder="T.ex. 9"
              />
            </Field>

            <Field label="Position">
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="fb-select"
                required
              >
                <option value="">Välj position</option>
                {POSITION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Förnamn">
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="fb-input"
                placeholder="Adam"
                required
              />
            </Field>

            <Field label="Efternamn">
              <input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="fb-input"
                required
              />
            </Field>
          </div>

          <div className="fb-soft px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-white/45">
              Förhandsvisning
            </p>
            <p className="mt-1 text-sm text-white/85">
              {displayName || "Spelarens namn visas här"}
            </p>
          </div>

          {errorMessage && (
            <div className="fb-soft px-4 py-3 text-sm text-red-300">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="fb-soft px-4 py-3 text-sm text-emerald-300">
              {successMessage}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={saving}
              className="fb-btn fb-btn-primary text-sm disabled:opacity-60"
            >
              {saving ? "Sparar..." : "Lägg till spelare"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-5 grid gap-4">
          <div className="fb-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white">Massimport</p>
                <p className="mt-1 text-sm fb-muted">
                  25 rader finns redo. Fyll bara i de spelare du behöver.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setBulkRows(createEmptyBulkRows())}
                className="fb-btn fb-btn-ghost text-sm"
              >
                Rensa alla rader
              </button>
            </div>

            <div className="fb-table-wrap mt-4 overflow-x-auto">
              <table className="fb-table min-w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left">
                    <th className="px-2 py-3 font-medium">Rad</th>
                    <th className="px-2 py-3 font-medium">Nr</th>
                    <th className="px-2 py-3 font-medium">Förnamn</th>
                    <th className="px-2 py-3 font-medium">Efternamn</th>
                    <th className="px-2 py-3 font-medium">Position</th>
                  </tr>
                </thead>
                <tbody>
                  {bulkRows.map((row) => (
                    <tr key={row.id} className="border-b border-white/5">
                      <td className="px-2 py-2 text-white/40">{row.id}</td>

                      <td className="px-2 py-2">
                        <input
                          value={row.jerseyNumber}
                          onChange={(e) =>
                            updateBulkRow(row.id, "jerseyNumber", e.target.value)
                          }
                          inputMode="numeric"
                          className="fb-input w-20 min-w-20"
                        />
                      </td>

                      <td className="px-2 py-2">
                        <input
                          value={row.firstName}
                          onChange={(e) =>
                            updateBulkRow(row.id, "firstName", e.target.value)
                          }
                          className="fb-input min-w-[140px]"
                        />
                      </td>

                      <td className="px-2 py-2">
                        <input
                          value={row.lastName}
                          onChange={(e) =>
                            updateBulkRow(row.id, "lastName", e.target.value)
                          }
                          className="fb-input min-w-[140px]"
                        />
                      </td>

                      <td className="px-2 py-2">
                        <select
                          value={row.position}
                          onChange={(e) =>
                            updateBulkRow(row.id, "position", e.target.value)
                          }
                          className="fb-select min-w-[140px]"
                        >
                          <option value="">Välj</option>
                          {POSITION_OPTIONS.map((option) => (
                            <option key={`${row.id}-${option.value}`} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={handleBulkSave}
                disabled={saving}
                className="fb-btn fb-btn-away text-sm disabled:opacity-60"
              >
                {saving ? "Sparar..." : "Spara spelare"}
              </button>
            </div>
          </div>

          {errorMessage && (
            <div className="fb-soft px-4 py-3 text-sm text-red-300">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="fb-soft px-4 py-3 text-sm text-emerald-300">
              {successMessage}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-white/75">{label}</span>
      {children}
    </label>
  );
}