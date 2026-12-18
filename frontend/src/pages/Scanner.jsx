
import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

function Scanner() {
  const scannerRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [ticketCode, setTicketCode] = useState("");
  const [resultCode, setResultCode] = useState("");
  const [error, setError] = useState("");

  const stopCamera = async () => {
    const scanner = scannerRef.current;

    if (!scanner) {
      setCameraActive(false);
      return;
    }

    try {
      if (scanner.isScanning) {
        await scanner.stop();
      }

      await scanner.clear();
    } catch (err) {
      console.error("Unable to stop scanner:", err);
    } finally {
      scannerRef.current = null;
      setCameraActive(false);
    }
  };

  const startCamera = async () => {
    setError("");
    setResultCode("");

    try {
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1,
        },
        async (decodedText) => {
          setTicketCode(decodedText);
          setResultCode(decodedText);
          await stopCamera();
        },
        () => {}
      );

      setCameraActive(true);
   } catch {
      scannerRef.current = null;
      setCameraActive(false);
      setError(
        "Could not access the camera. Please allow camera permission or use manual entry."
      );
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const code = ticketCode.trim();

    if (!code) {
      setError("Please enter a ticket code.");
      return;
    }

    setError("");
    setResultCode(code);
  };

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;

      if (scanner?.isScanning) {
        scanner.stop()
          .then(() => scanner.clear())
          .catch(() => {});
      }
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            ORGANIZER DASHBOARD
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            Ticket Scanner
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-slate-500">
            Scan participants' QR codes or enter their ticket code manually.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                QR Code Scanner
              </h2>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  cameraActive
                    ? "bg-green-50 text-green-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {cameraActive ? "Camera active" : "Camera inactive"}
              </span>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
              <div
                id="qr-reader"
                className="min-h-72 w-full"
              />
            </div>

            <p className="mt-3 text-center text-xs text-slate-400">
              Position the QR code inside the camera scanning area.
            </p>

            <div className="mt-5">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
                >
                  Start Camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="w-full rounded-xl border border-red-200 bg-red-50 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-100"
                >
                  Stop Camera
                </button>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Manual Ticket Entry
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Can't scan the QR code? Enter the ticket number below.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6">
              <label
                htmlFor="ticketCode"
                className="text-sm font-semibold text-slate-700"
              >
                Ticket code
              </label>

              <input
                id="ticketCode"
                type="text"
                value={ticketCode}
                onChange={(e) => setTicketCode(e.target.value)}
                placeholder="e.g. EC-2027-001"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />

              <button
                type="submit"
                className="mt-4 w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                Read Ticket Code
              </button>
            </form>

            {error && (
              <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {resultCode && (
              <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
                <div className="flex items-center gap-2">
                  <span className="text-xl">📋</span>
                  <h3 className="font-bold text-slate-900">
                    Ticket code captured
                  </h3>
                </div>

                <p className="mt-3 break-all rounded-lg bg-white p-3 font-mono text-sm font-semibold text-slate-800">
                  {resultCode}
                </p>

                <p className="mt-3 text-xs leading-5 text-slate-500">
                  Code captured successfully. Actual ticket verification
                  will be handled by the backend.
                </p>
              </div>
            )}

            {!resultCode && !error && (
              <div className="mt-8 rounded-xl border border-dashed border-slate-200 p-6 text-center">
                <span className="text-3xl">🎟️</span>
                <p className="mt-3 text-sm font-semibold text-slate-700">
                  Waiting for a ticket
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Scanned or entered ticket codes will appear here.
                </p>
              </div>
            )}
          </section>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Frontend preview. Ticket validation is not connected to the backend.
        </p>
      </div>
    </main>
  );
}

export default Scanner;
