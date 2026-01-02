"use client";

import { useState } from "react";
import { explainSQL } from "../lib/api";

export default function Home() {
  const [sql, setSql] = useState("");
  const [dialect, setDialect] = useState("PostgreSQL");
  const [persona, setPersona] = useState("Interview");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleExplain() {
    if (!sql.trim()) {
      setError("Please enter a SQL query");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const data = await explainSQL({ sql, dialect, persona });
      setResult(data.explanation);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-5">
      <h1 className="text-2xl font-bold">SQL Explainer</h1>

      <textarea
        className="w-full border rounded p-3"
        rows={6}
        placeholder="Paste your SQL query here..."
        value={sql}
        onChange={(e) => setSql(e.target.value)}
      />

      <div className="flex gap-4">
        <select
          className="border rounded p-2"
          value={dialect}
          onChange={(e) => setDialect(e.target.value)}
        >
          <option>PostgreSQL</option>
          <option>MySQL</option>
          <option>SQL Server</option>
          <option>BigQuery</option>
          <option>Snowflake</option>
        </select>

        <select
          className="border rounded p-2"
          value={persona}
          onChange={(e) => setPersona(e.target.value)}
        >
          <option>Student</option>
          <option>Data Analyst</option>
          <option>Manager</option>
          <option>Interview</option>
        </select>
      </div>

      <button
        onClick={handleExplain}
        disabled={loading}
        className="bg-black text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {loading ? "Explaining..." : "Explain SQL"}
      </button>

      {error && <p className="text-red-600">{error}</p>}

      {result && (
        <pre className="bg-gray-100 p-4 rounded whitespace-pre-wrap">
          {result}
        </pre>
      )}
    </main>
  );
}
