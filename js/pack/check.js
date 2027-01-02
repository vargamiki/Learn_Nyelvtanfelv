// ===== Válasz ellenőrzése (DOM nélkül, tesztelhető) =====
// Nyelvtani app: az ÉKEZET számít (kör ≠ kor), a kis- és nagybetű nem, a felesleges szóköz nem.
// A szótár-alapú elfogadás (több jó megoldású feladatok) a „valid” függvényen át jön (terv 5. pont): { accept(fieldIndex, text) → bool }.

export const norm = s => String(s ?? "").normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();

// Visszaad: { ok, parts? } – a „fields” típusnál mezőnként is megmondja, melyik jó
export function checkAnswer(ans, input, extra = {}) {
  switch (ans.kind) {
    case "choice": return { ok: input === ans.value };
    // order: a szavak a mezők sorrendjében; mindegyiknek a saját helyén kell állnia
    case "order": {
      if (!Array.isArray(input) || input.length !== ans.value.length) return { ok: false };
      const parts = input.map((x, i) => x === ans.value[i]);
      return { ok: parts.every(Boolean), parts };
    }
    // grid: a rácsban kijelölt betűsorok; a sorrendjük és a húzás iránya mindegy, de egy szó csak egyszer számít
    case "grid": {
      if (!Array.isArray(input) || input.length !== ans.value.length) return { ok: false };
      const free = new Set(ans.value.keys());
      const parts = input.map(x => {
        const got = norm(x), back = [...got].reverse().join("");
        const k = [...free].find(j => [got, back].includes(norm(ans.value[j])));
        return k !== undefined && free.delete(k);
      });
      return { ok: parts.every(Boolean), parts };
    }
    case "fields": {
      if (!Array.isArray(input) || input.length !== ans.value.length) return { ok: false };
      const fits = (i, got) => got !== "" && (got === norm(ans.value[i]) || (ans.alts?.[i] || []).some(a => norm(a) === got) || !!extra.valid?.(i, got));
      // anyOrder: a mezők sorrendje mindegy, de minden érték csak egyszer számít (az ismételt szó hibás)
      const free = new Set(ans.value.keys());
      const parts = input.map((x, i) => {
        const got = norm(x);
        if (!ans.anyOrder) return fits(i, got);
        const k = [...free].find(j => fits(j, got));
        return k !== undefined && free.delete(k);
      });
      return { ok: parts.every(Boolean), parts };
    }
  }
  return { ok: false };
}

// A felhasználó válaszának szöveges alakja (hibanaplóhoz, magyarázathoz)
export function answerText(ans, input) {
  if (input == null) return "–";
  switch (ans.kind) {
    case "choice": return ans.options[input] ?? "–";
    case "order": return Array.isArray(input) ? input.join(" → ") : "–";
    case "grid":
    case "fields": return Array.isArray(input) ? input.map(x => String(x).trim() || "–").join(", ") : "–";
  }
  return String(input);
}
export const correctText = ans => ans.kind === "choice" ? String(ans.options[ans.value]) : ans.value.join(ans.kind === "order" ? " → " : ", ");
