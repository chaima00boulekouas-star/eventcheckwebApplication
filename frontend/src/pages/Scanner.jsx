
import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import api from "../api/client";

function Scanner() {
  const [manualToken, setManualToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const processingRef = useRef(false);

  const validateTicket = async (token) => {
    if (!token.trim() || processingRef.current) return;

    try {
      processingRef.current = true;
      setLoading(true);
      setError("");
      setResult(null);

      const response = await api.post("/tickets/validate", {
        qr_token: token.trim(),
      });

      setResult(response.data);
      setManualToken("");
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Ticket validation failed. Please try again."
      );
    } finally {
      setLoading(false);
      processingRef.current = false;
    }
  };

  // Start the camera scanner
  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "eventcheck-qr-reader",
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true,
      },
      false
    );

    scanner.render(
      (decodedText) => {
        validateTicket(decodedText);
      },
      () => {
        // Ignore normal camera scanning errors.
      }
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    validateTicket(manualToken);
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Organizer tools
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Ticket Scanner
          </h1>

          <p className="mt-3 text-slate-500">
            Scan a participant's QR code to validate their ticket.
          </p>
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <h2 className="text-lg font-bold text-slate-900">
            Scan QR code
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Allow camera access and place the QR code inside the scanning area.
          </p>

          <div
            id="eventcheck-qr-reader"
            className="mx-auto mt-6 w-full max-w-lg overflow-hidden rounded-xl"
          />

          {loading && (
            <div className="mt-5 rounded-xl bg-blue-50 p-4 text-center text-sm font-semibold text-blue-700">
              Validating ticket...
            </div>
          )}

          {result && (
            <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5">
              <div className="flex items-center gap-3">
                <span className="text-3xl">✓</span>
                <div>
                  <h3 className="font-bold text-green-800">
                    Ticket accepted
                  </h3>
                  <p className="mt-1 text-sm text-green-700">
                    The ticket has been successfully validated.
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t border-green-200 pt-4 text-sm text-green-800">
                <p>
                  <strong>Result:</strong> {result.result}
                </p>
                <p>
                  <strong>Status:</strong> {result.status}
                </p>
                {result.scanned_at && (
                  <p>
                    <strong>Scanned at:</strong>{" "}
                    {new Date(result.scanned_at).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5">
              <h3 className="font-bold text-red-800">
                Ticket rejected
              </h3>
              <p className="mt-2 text-sm text-red-700">{error}</p>
            </div>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <h2 className="text-lg font-bold text-slate-900">
            Enter token manually
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Use this option if the camera is unavailable.
          </p>

          <form onSubmit={handleManualSubmit} className="mt-5">
            <textarea
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder="Paste the QR token here..."
              rows={3}
              className="w-full rounded-xl border border-slate-300 p-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <button
              type="submit"
              disabled={loading || !manualToken.trim()}
              className="mt-4 w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {loading ? "Checking..." : "Validate ticket"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

export default Scanner;
