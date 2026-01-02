export async function explainSQL(payload: {
  sql: string;
  dialect: string;
  persona: string;
}) {console.log("PAYLOAD BEING SENT:", payload);
  const res = await fetch("http://127.0.0.1:8000/explain", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Failed to explain SQL");
  }

  return res.json();
}
