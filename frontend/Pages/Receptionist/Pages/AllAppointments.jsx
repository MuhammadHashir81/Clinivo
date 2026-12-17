import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Loader,
  Search,
  Stethoscope,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { api } from "../../../services/api";

const PAGE_LIMIT = 10;

const AllAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalAppointments, setTotalAppointments] = useState(0);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [waiting,setWaiting] = useState(0)
  const [completed,setCompleted] = useState(0)
  const [cancelled,setCancelled] = useState(0)
  const [totalAppointmentsStat, setTotalAppointmentsStat] = useState(0)
  

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/receptionist/appointment/get/all", {
        params: {
          page,
          limit: PAGE_LIMIT,
          search: debouncedSearch,
          status,
          date,
        },

      });

      console.log(response)

      setAppointments(response.appointments ?? []);
      setTotalAppointmentsStat(response.totalAppointmentsStat.length)

      const waiting = response.getStatus.filter((s)=> s.status === 'waiting' )
      const completed = response.getStatus.filter((s)=> s.status === 'completed')
      const cancelled = response.getStatus.filter((s)=> s.status === 'cancelled')
      

      setWaiting(waiting)
      setCompleted(completed)
      setCancelled(cancelled)

      setTotalAppointments(response.totalAppointments ?? 0);
      setTotalPages(response.totalPages ?? 0);
    } catch (fetchError) {
      setError(
        fetchError.response?.data?.message ||
          fetchError.response?.data?.error ||
          "Could not load appointments. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, status, date]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setDate("");
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              to="/receptionist"
              className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
            >
              <ArrowLeft size={16} /> Back to dashboard
            </Link>
            <h1 className="text-2xl font-semibold">All appointments</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Search and review appointments for your clinic.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <CalendarDays size={16} className="text-primary" />
            <span>{totalAppointments} appointments</span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-5 py-6">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard title="Matching appointments" value={totalAppointmentsStat} icon={Users} />
          <SummaryCard title="Waiting" value={waiting.length} icon={Clock3} />
          <SummaryCard title="Completed" value={completed.length} icon={CalendarDays} />
          <SummaryCard title="Cancelled" value={cancelled?.length} icon={X} />
        </section>

        <section className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row">
            <label className="relative min-w-0 flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search patient, phone, or doctor"
                className="h-10 w-full rounded-lg border border-border bg-background pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="h-10 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            >
              <option value="">All statuses</option>
              <option value="waiting">Waiting</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <input
              type="date"
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by created date"
              className="h-10 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
            />

            {(search || status || date) && (
              <button
                type="button"
                onClick={clearFilters}
                className="h-10 rounded-lg border border-border px-4 text-sm font-medium transition hover:bg-muted"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-muted/30">
                <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3 font-semibold">Patient</th>
                  <th className="px-5 py-3 font-semibold">Doctor</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 font-semibold">Gender</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Details</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <TableMessage><Loader/></TableMessage>
                ) : error ? (
                  <TableMessage>
                    <span>{error}</span>
                    <button
                      type="button"
                      onClick={fetchAppointments}
                      className="ml-2 font-medium text-primary hover:underline"
                    >
                      Retry
                    </button>
                  </TableMessage>
                ) : appointments.length === 0 ? (
                  <TableMessage>No appointments match these filters.</TableMessage>
                ) : (
                  appointments.map((appointment) => (
                    <tr
                      key={appointment._id}
                      className="border-b border-border last:border-0 hover:bg-muted/20"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <UserRound size={17} />
                          </div>
                          <div>
                            <p className="text-sm font-medium">{appointment.name}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">{appointment.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm">
                          <Stethoscope size={16} className="text-primary" />
                          {appointment.doctorName}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-muted-foreground">
                        {formatDateTime(appointment.date)}
                      </td>
                      <td className="px-5 py-4 text-sm capitalize text-muted-foreground">
                        {appointment.gender || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={appointment.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedAppointment(appointment)}
                          title="View appointment details"
                          aria-label={`View ${appointment.name}'s appointment`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
                        >
                          <Eye size={17} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <footer className="flex flex-col gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Page {totalPages === 0 ? 0 : page} of {totalPages}
              <span className="px-2">·</span>
              {totalAppointments} matching appointments
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page === 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                className="inline-flex cursor-pointer h-9 items-center gap-1 rounded-lg border border-border px-3 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <button
                type="button"
                disabled={page === totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex cursor-pointer h-9 items-center gap-1 rounded-lg border border-border  px-3 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </footer>
        </section>
      </div>

      {selectedAppointment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedAppointment(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="appointment-details-title"
            className="w-full max-w-lg rounded-xl border border-border bg-card shadow-xl"
          >
            <div className="flex items-start justify-between border-b border-border px-5 py-4">
              <div>
                <h2 id="appointment-details-title" className="text-lg font-semibold">
                  Appointment details
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">ID: {selectedAppointment._id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                aria-label="Close details"
                className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
              >
                <X size={18} />
              </button>
            </div>
            <dl className="grid gap-4 p-5 sm:grid-cols-2">
              <Detail label="Patient" value={selectedAppointment.name} />
              <Detail label="Phone" value={selectedAppointment.phone} />
              <Detail label="Doctor" value={selectedAppointment.doctorName} />
              <Detail label="Gender" value={selectedAppointment.gender || "—"} />
              <Detail label="Created" value={formatDateTime(selectedAppointment.date)} />
              <div>
                <dt className="mb-2 text-xs text-muted-foreground">Status</dt>
                <dd><StatusBadge status={selectedAppointment.status} /></dd>
              </div>
            </dl>
          </section>
        </div>
      )}
    </main>
  );
};

const SummaryCard = ({ title, value, icon: Icon }) => (
  <div className="flex items-center justify-between rounded-xl border border-border bg-card p-5">
    <div>
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
      <Icon size={19} />
    </div>
  </div>
);

const TableMessage = ({ children }) => (
  <tr>
    <td colSpan={6} className="px-5 py-14 text-center text-sm text-muted-foreground">
      {children}
    </td>
  </tr>
);

const StatusBadge = ({ status }) => {
  const styles = {
    waiting: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    completed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    cancelled: "bg-red-500/10 text-red-700 dark:text-red-400",
  };

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[status] || "bg-muted text-muted-foreground"}`}>
      {status || "unknown"}
    </span>
  );
};

const Detail = ({ label, value }) => (
  <div>
    <dt className="mb-1 text-xs text-muted-foreground">{label}</dt>
    <dd className="text-sm font-medium">{value || "—"}</dd>
  </div>
);

const formatDateTime = (value) => {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export default AllAppointments;
