import { useEffect, useState, useRef } from "react";
import { animate } from "animejs";

import { walletApi } from "../../services/api";

import Alert from "../../components/Alert";
import EmptyState from "../../components/EmptyState";
import Page from "../../components/Page";
import Transaction from "../../components/Transaction";

import "./Statement.css";

const LIMIT = 20;

export default function Statement() {
  const [entries, setEntries] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const listRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  async function downloadStatement() {
    setDownloading(true);
    setDownloadError("");
    try { await walletApi.downloadLedgerPdf({ fromDate, toDate }); }
    catch (err) { setDownloadError(err.message); }
    finally { setDownloading(false); }
  }

  useEffect(() => {
    let active = true;

    walletApi
      .ledger({ page, limit: LIMIT })
      .then((r) => {
        if (!active) return;
        setEntries(r.data?.entries || []);
        setError("");
      })
      .catch((e) => {
        if (!active) return;
        setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page]);

  // Anime.js stagger
  useEffect(() => {
    if (loading || !entries.length || !listRef.current) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const items = listRef.current.querySelectorAll(".transaction");
    if (!items.length) return;

    const anim = animate(items, {
      opacity: [0, 1],
      translateY: [6, 0],
      delay: (el, i) => i * 30,
      duration: 250,
      ease: "outQuad",
    });

    return () => {
      if (anim && typeof anim.cancel === "function") anim.cancel();
    };
  }, [entries, loading]);

  const invalidRange = fromDate && toDate && fromDate > toDate;

  const handlePageChange = (newPage) => {
    setLoading(true);
    setPage(newPage);
  };

  return (
    <Page title="Statement" subtitle="Review your wallet activity or export a PDF for a date range.">
      <section className="panel">
        <div className="panel-title mb-3">
          <h2>Export statement</h2>
        </div>

        <div className="statement-filters">
          <div className="field-inline">
            <label htmlFor="stmt-from" className="form-label mb-1">
              From date
            </label>
            <input
              id="stmt-from"
              type="date"
              className="form-control"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="field-inline">
            <label htmlFor="stmt-to" className="form-label mb-1">
              To date
            </label>
            <input
              id="stmt-to"
              type="date"
              className="form-control"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <button type="button" className="btn btn-primary" disabled={Boolean(invalidRange) || downloading}
            onClick={downloadStatement}>
            {downloading ? "Downloading…" : "Download PDF"} <span aria-hidden="true">↓</span>
          </button>
        </div>

        {invalidRange && <Alert>Choose an end date on or after the start date.</Alert>}
        {downloadError && <Alert>{downloadError}</Alert>}

        <div className="panel-title mt-4"><h2>Ledger activity</h2></div>

        {error ? (
          <Alert>{error}</Alert>
        ) : loading ? (
          <div className="skeleton-lines">
            <i />
            <i />
            <i />
            <i />
          </div>
        ) : entries.length ? (
          <div ref={listRef} className="transaction-list">
            {entries.map((x, i) => (
              <Transaction
                key={x.transaction ? `${x.transaction}-${i}` : i}
                item={x}
              />
            ))}
          </div>
        ) : (
          <EmptyState text="No ledger entries yet." />
        )}

        <div className="pagination-row">
          <button
            className="btn btn-light"
            disabled={page <= 1 || loading}
            onClick={() => handlePageChange(Math.max(1, page - 1))}
          >
            ← Previous
          </button>

          <span className="fw-semibold">Page {page}</span>

          <button
            className="btn btn-light"
            disabled={loading || entries.length < LIMIT}
            onClick={() => handlePageChange(page + 1)}
          >
            Next →
          </button>
        </div>
      </section>
    </Page>
  );
}
