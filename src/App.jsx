import React, { useState, useEffect } from "react";

export default function App() {
  const [description, setDescription] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminPass, setAdminPass] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const BACKEND_ENDPOINT = "";

  useEffect(() => {
    const saved = localStorage.getItem("rw_requests_v1");
    if (saved) setSubmissions(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("rw_requests_v1", JSON.stringify(submissions));
  }, [submissions]);

  function validatePhone(p) {
    const cleaned = p.replace(/[^0-9+]/g, "");
    return /^\+?\d{7,15}$/.test(cleaned);
  }

  function validateEmail(e) {
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);

    if (!description.trim()) return setMessage({ type: "error", text: "Please enter the work you're requesting." });
    if (!whatsapp.trim() && !email.trim())
      return setMessage({ type: "error", text: "Please provide at least a WhatsApp number or an email address." });
    if (whatsapp && !validatePhone(whatsapp)) return setMessage({ type: "error", text: "Enter a valid WhatsApp number (digits, optional leading +)." });
    if (email && !validateEmail(email)) return setMessage({ type: "error", text: "Enter a valid email address." });
    if (!consent) return setMessage({ type: "error", text: "Please consent to share contact details so we can act on the request." });

    const req = {
      id: Date.now().toString(36),
      createdAt: new Date().toISOString(),
      name: name.trim() || "-",
      description: description.trim(),
      whatsapp: whatsapp.trim() || "-",
      email: email.trim() || "-",
      status: "new",
    };

    setSubmissions((s) => [req, ...s]);

    if (BACKEND_ENDPOINT) {
      try {
        await fetch(BACKEND_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(req),
        });
      } catch (err) {
        console.warn("Failed to post to backend:", err);
      }
    }

    setDescription("");
    setWhatsapp("");
    setEmail("");
    setName("");
    setConsent(false);
    setMessage({ type: "success", text: "Request submitted — thank you! We'll reach out soon." });
  }

  function authAdmin() {
    if (adminPass === "admin123") {
      setIsAuthenticated(true);
      setMessage({ type: "success", text: "Admin signed in." });
    } else {
      setMessage({ type: "error", text: "Wrong admin password." });
    }
  }

  function toggleStatus(id) {
    setSubmissions((s) => s.map((r) => (r.id === id ? { ...r, status: r.status === "new" ? "processing" : "done" } : r)));
  }

  function deleteRequest(id) {
    if (!confirm("Delete this request permanently?")) return;
    setSubmissions((s) => s.filter((r) => r.id !== id));
  }

  function exportCSV() {
    const headers = ["id", "createdAt", "name", "description", "whatsapp", "email", "status"];
    const rows = submissions.map((r) => headers.map((h) => `\"${String(r[h] || "").replace(/\"/g, '\"\"')}\"`).join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `remote_requests_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Remote Work Requests — India</h1>
            <p className="mt-1 text-sm text-gray-600">People submit work they need done remotely and provide WhatsApp/email to connect.</p>
          </div>
          <div>
            <button
              onClick={() => setIsAdminOpen((v) => !v)}
              className="px-3 py-1 border rounded-md text-sm bg-white shadow-sm"
            >
              {isAdminOpen ? "Close Admin" : "Open Admin"}
            </button>
          </div>
        </header>

        <main className="bg-white p-6 rounded-2xl shadow">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Your name (optional)</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full border rounded-md p-2"
                placeholder="eg. Rajesh Kumar"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Describe the work you want done</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                className="mt-1 block w-full border rounded-md p-2"
                placeholder="Give a clear description: scope, deliverables, timeline, budget (if any)."
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">WhatsApp number</label>
                <input
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="mt-1 block w-full border rounded-md p-2"
                  placeholder="+91XXXXXXXXXX"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email address</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 block w-full border rounded-md p-2"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <div className="text-sm text-gray-600">I consent to share my contact details so the site owner can contact me.</div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 text-white rounded-md shadow-sm hover:bg-indigo-700"
              >
                Submit request
              </button>
              <button
                type="button"
                onClick={() => { setDescription(""); setWhatsapp(""); setEmail(""); setName(""); setConsent(false); setMessage(null); }}
                className="px-3 py-2 border rounded-md"
              >
                Clear
              </button>
            </div>

            {message && (
              <div className={`p-3 rounded-md ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                {message.text}
              </div>
            )}
          </form>

          <div className="mt-6 text-sm text-gray-500">
            Note: Submissions are stored locally in the site (in your browser). To receive them centrally, connect the site to a backend webhook or service (Firebase/Airtable/Make/Integromat). See admin for export options.
          </div>
        </main>

        {isAdminOpen && (
          <aside className="mt-8 bg-white p-6 rounded-2xl shadow">
            <h2 className="text-lg font-semibold mb-3">Admin panel</h2>
            {!isAuthenticated ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">Enter admin password to view and manage requests.</p>
                <div className="flex items-center gap-2">
                  <input value={adminPass} onChange={(e) => setAdminPass(e.target.value)} className="p-2 border rounded-md" placeholder="Admin password" />
                  <button onClick={authAdmin} className="px-3 py-1 bg-indigo-600 text-white rounded-md">Sign in</button>
                </div>
                <p className="text-xs text-gray-500">Tip: change the password inside the source code before public deployment.</p>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm text-gray-600">Total requests: <strong>{submissions.length}</strong></div>
                  <div className="flex items-center gap-2">
                    <button onClick={exportCSV} className="px-2 py-1 border rounded-md text-sm">Export CSV</button>
                    <button onClick={() => { localStorage.removeItem('rw_requests_v1'); setSubmissions([]); }} className="px-2 py-1 border rounded-md text-sm">Clear All</button>
                  </div>
                </div>

                <div className="space-y-3">
                  {submissions.length === 0 && <div className="text-sm text-gray-500">No requests yet.</div>}
                  {submissions.map((r) => (
                    <div key={r.id} className="border rounded-lg p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-sm text-gray-500">{new Date(r.createdAt).toLocaleString()}</div>
                          <div className="font-medium">{r.name}</div>
                        </div>
                        <div className="text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs ${r.status === 'new' ? 'bg-yellow-100 text-yellow-800' : r.status === 'processing' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>{r.status}</span>
                        </div>
                      </div>

                      <div className="mt-2 text-sm text-gray-700">{r.description}</div>
                      <div className="mt-3 text-sm text-gray-600">
                        <div>WhatsApp: {r.whatsapp}</div>
                        <div>Email: {r.email}</div>
                      </div>

                      <div className="mt-3 flex gap-2">
                        <button onClick={() => toggleStatus(r.id)} className="px-2 py-1 border rounded-md text-sm">Toggle status</button>
                        <button onClick={() => { navigator.clipboard?.writeText(`${r.whatsapp} ${r.email}`); alert('Contact copied to clipboard'); }} className="px-2 py-1 border rounded-md text-sm">Copy contact</button>
                        <button onClick={() => deleteRequest(r.id)} className="px-2 py-1 border rounded-md text-sm text-red-600">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}

        <footer className="mt-8 text-center text-xs text-gray-500">Built with ❤️ — change the admin password & BACKEND_ENDPOINT before public launch.</footer>
      </div>
    </div>
  );
}
