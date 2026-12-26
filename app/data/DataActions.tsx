"use client";
import { useState } from "react";
import { deleteData, exportData, setConsent, useStore } from "@/lib/store";

export default function DataActions() {
  const { consent } = useStore();
  const [askDelete, setAskDelete] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [exported, setExported] = useState(false);

  const download = () => {
    const blob = new Blob([exportData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "skillbridge-data.json";
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
  };

  return (
    <div className="stack s16">
      <div className="row">
        <button className="btn" onClick={download}>Export JSON</button>
        {exported && <span className="tag green">Export downloaded</span>}
      </div>
      {!askDelete && !deleted && (
        <div className="row">
          <button className="btn quiet" onClick={() => setAskDelete(true)}>Delete my data</button>
        </div>
      )}
      {askDelete && (
        <div className="panel stack s16" role="alertdialog" aria-labelledby="del-title">
          <h3 id="del-title">Delete all data in this browser?</h3>
          <p className="small">This removes proposals, audit events and your choices stored here. It cannot be undone.</p>
          <div className="row">
            <button className="btn" onClick={() => { deleteData(); setAskDelete(false); setDeleted(true); }}>Yes, delete</button>
            <button className="btn quiet" onClick={() => setAskDelete(false)}>Cancel</button>
          </div>
        </div>
      )}
      {deleted && <p className="tag green" role="status">Your data was deleted from this browser. Sample data is back.</p>}
      <div className="row">
        <button className="btn quiet" onClick={() => setConsent()} disabled={consent}>
          {consent ? "Consent saved" : "I have read this notice"}
        </button>
        {consent && <span className="small muted">Consent is saved in this browser.</span>}
      </div>
    </div>
  );
}
