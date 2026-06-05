import { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { parseCsvText, autoMap, defectColumns } from '../utils/csv.js';
import { deriveRows } from '../utils/oee.js';

const Ctx = createContext(null);
export const useData = () => useContext(Ctx);

export function DataProvider({ children }) {
  const [parsed, setParsed] = useState(null); // { rows, columns, profile, numericCols }
  const [mapping, setMapping] = useState({});
  const [sourceName, setSourceName] = useState('');

  const ingest = useCallback((result, name) => {
    setParsed(result);
    setMapping(autoMap(result.profile));
    setSourceName(name || 'uploaded.csv');
  }, []);

  const loadSample = useCallback(async () => {
    const res = await fetch(import.meta.env.BASE_URL + 'sample_oee.csv');
    const text = await res.text();
    ingest(parseCsvText(text), 'sample_oee.csv');
  }, [ingest]);

  const derived = useMemo(
    () => (parsed ? deriveRows(parsed.rows, mapping) : []),
    [parsed, mapping]
  );
  const defectCols = useMemo(
    () => (parsed ? defectColumns(parsed.profile) : []),
    [parsed]
  );

  const value = {
    parsed,
    columns: parsed?.columns || [],
    profile: parsed?.profile || [],
    numericCols: parsed?.numericCols || [],
    rows: parsed?.rows || [],
    derived,
    defectCols,
    mapping,
    setMapping,
    ingest,
    loadSample,
    sourceName,
    hasData: !!parsed && derived.length > 0,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
