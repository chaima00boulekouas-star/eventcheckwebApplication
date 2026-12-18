
import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import api from "../api/client";

function Scanner() {
  const [manualToken, setManualToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const processingRef = useRef(false);
  const lastCameraTokenRef = useRef("");

  // Extract useful backend error messages
  const getErrorMessage = (err) => {
    const detail = err.response?.data?.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (detail?.result === "already_used") {
      const scannedAt = detail.scanned_at
        ? new Date(detail.scanned_at).toLocaleString()
        : "an earlier time";

      return `This ticket has already been used. Previous scan: ${scannedAt}`;
    }

    if (err.response?.status === 401) {
      return "Your session has expired. Please log in again.";
    }

    if (err.response?.status === 403) {
      return "You cannot validate tickets for this event. Only its organizer can scan them.";
    }

    if (err.response?.status === 404) {
      return "Ticket not found. Check that you entered the correct QR token.";
    }

    if (err.response?.status === 409) {
      return "This ticket is no longer valid or has already been used.";
    }

    if (!err.response) {
      return "Cannot connect to the server. Check that the backend is running.";
    }

    return "Ticket validation failed. Please try again.";
  };

  // Validate a ticket using its QR token
  const validateTicket = async (token) => {
    const cleanToken = token.trim();

    if (!cleanToken || processingRef.current) {
      return;
    }

    processingRef.current = true;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await api.post("/tickets/validate", {
        qr_token: cleanToken,
      });

      setResult(response.data);
      setManualToken("");

    } catch (err) {
      setError(getErrorMessage(err));

    } finally {
      setLoading(false);
      processingRef.current = false;
    }
  };

  // Initialize camera scanner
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
        const token = decodedText.trim();

        // Prevent repeated camera frames from submitting the same QR
        if (
          !token ||
          token === lastCameraTokenRef.current ||
          processingRef.current
        ) {
          return;
        }

        lastCameraTokenRef.current = token;
        validateTicket(token);
      },
      () => {}
    );

    return () => {
      scanner.clear().catch((err) => {
        console.warn("Scanner cleanup:", err);
      });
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

          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
            Ticket Scanner
          </h1>

          <p className="mt-3 text-slate-500">
            Scan a participant's QR code to validate their ticket.
          </p>
        </div>

        <section className="mt-8 rounded-2xl border bg-white p-5 shadow-sm sm:p-8">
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
            <div className="mt-5 rounded-xl bg-blue-50 p-4 text-center font-semibold text-blue-700">
              Validating ticket...
            </div>
          )}

          {result && (
            <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5">
              <h3 className="text-lg font-bold text-green-800">
                ✓ Ticket accepted
              </h3>

              <p className="mt-2 text-sm text-green-700">
                The ticket has been successfully validated.
              </p>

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

              <p className="mt-2 text-sm text-red-700">
                {error}
              </p>
            </div>
          )}
        </section>

        <section className="mt-6 rounded-2xl border bg-white p-5 shadow-sm sm:p-8">
          <h2 className="text-lg font-bold text-slate-900">
            Enter token manually
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Use this option if the camera is unavailable.
          </p>

          <form onSubmit={handleManualSubmit} className="mt-5">
            <textarea
              value={manualToken}
              onChange={(e) => {
                setManualToken(e.target.value);
                setError("");
                setResult(null);
              }}
              placeholder="Paste the QR token here..."
              rows={3}
              required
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
