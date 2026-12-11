import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import {
    CalendarDays,
    Users,
    CheckCircle,
    Clock,
    UserRound,
    FileText,
    ArrowRight,
    Stethoscope,
    Search,
    Play,
    X,
    Plus,
    Trash2,
    Bell,
    UserX,
    Ban,
    Hourglass,
    Sparkles,
    Phone,
    CalendarClock,
    Activity,
    Timer,
    Send,
    LogOut,
    User,
    CheckCheck,
    Filter
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  Mock data — replace with API calls (GET /doctor/appointments?date=today)   */
/* -------------------------------------------------------------------------- */



const INITIAL_FOLLOW_UPS = [
    { id: 'f1', patient: 'Zainab Fatima', due: 'Today', note: 'Lab report review', reminded: false },
    { id: 'f2', patient: 'Kamran Butt', due: 'Tomorrow', note: 'Post-treatment check', reminded: false },
    { id: 'f3', patient: 'Nadia Aslam', due: 'In 3 days', note: 'BP recheck', reminded: true },
];

const INITIAL_ACTIVITY = [
    { id: 'n1', text: 'Sana Iqbal booked a 3:30 PM slot', time: '20 min ago' },
    { id: 'n2', text: 'Usman Tariq checked in at reception', time: '8 min ago' },
    { id: 'n3', text: 'Ali Khan visit completed', time: '1 hr ago' },
];


const FOLLOW_UP_OPTIONS = [
    { value: '', label: 'No follow-up' },
    { value: '3', label: 'In 3 days' },
    { value: '7', label: 'In 1 week' },
    { value: '14', label: 'In 2 weeks' },
    { value: '30', label: 'In 1 month' },
];

const STATUS_CONFIG = {
    scheduled: { label: 'Scheduled', className: 'bg-muted text-muted-foreground' },
    confirmed: { label: 'Confirmed', className: 'bg-secondary text-primary' },
    waiting: { label: 'Waiting', className: 'bg-amber-100 text-amber-700' },
    'in-progress': { label: 'In consultation', className: 'bg-primary text-primary-foreground' },
    completed: { label: 'Completed', className: 'bg-green-100 text-green-700' },
    'no-show': { label: 'No-show', className: 'bg-red-100 text-red-700' },
    cancelled: { label: 'Cancelled', className: 'bg-muted text-muted-foreground line-through' },
};

const FILTERS = [
    { key: 'all', label: 'All' },
    { key: 'waiting', label: 'Waiting' },
    { key: 'completed', label: 'Completed' },
];

const AVAILABILITY_OPTIONS = [
    { key: 'available', label: 'Available', dot: 'bg-green-500' },
    { key: 'break', label: 'On break', dot: 'bg-amber-500' },
    { key: 'off', label: 'Off duty', dot: 'bg-red-500' },
];


/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */


const formatDateTime = (d) => {

    const date = new Date(d)
    return date.toLocaleDateString('en-PK', {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    })
};

const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
};


const emptyMedicine = () => ({ id: crypto.randomUUID(), name: '', dose: '', duration: '' });

/* -------------------------------------------------------------------------- */
/*  Consultation modal                                                         */
/* -------------------------------------------------------------------------- */

const ConsultationModal = ({ appointment, onClose, onSave }) => {
    const [diagnosis, setDiagnosis] = useState('');
    const [notes, setNotes] = useState('');
    const [medicines, setMedicines] = useState([emptyMedicine()]);
    const [followUp, setFollowUp] = useState('');

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const updateMedicine = (id, field, value) =>
        setMedicines((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)));

    const removeMedicine = (id) =>
        setMedicines((prev) => (prev.length === 1 ? [emptyMedicine()] : prev.filter((m) => m.id !== id)));

    const handleSave = () => {
        onSave({
            diagnosis: diagnosis.trim(),
            notes: notes.trim(),
            prescription: medicines.filter((m) => m.name.trim()),
            followUpDays: followUp ? Number(followUp) : null,
        });
    };

    const inputClass =
        'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20';

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="consultation-title"
            onClick={onClose}
        >
            <div
                className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border bg-card"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between border-b border-border p-5">
                    <div>
                        <h2 id="consultation-title" className="font-semibold text-card-foreground">
                            Finish consultation
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {appointment.patient} · {appointment.age} yrs · {appointment.reason}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="space-y-5 p-5">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-card-foreground" htmlFor="diagnosis">
                            Diagnosis
                        </label>
                        <input
                            id="diagnosis"
                            value={diagnosis}
                            onChange={(e) => setDiagnosis(e.target.value)}
                            placeholder="e.g. Seasonal flu"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-card-foreground" htmlFor="notes">
                            Clinical notes
                        </label>
                        <textarea
                            id="notes"
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Observations, advice given, tests requested"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <div className="mb-1.5 flex items-center justify-between">
                            <span className="text-sm font-medium text-card-foreground">Prescription</span>
                            <button
                                onClick={() => setMedicines((prev) => [...prev, emptyMedicine()])}
                                className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80"
                            >
                                <Plus size={14} />
                                Add medicine
                            </button>
                        </div>

                        <div className="space-y-2">
                            {medicines.map((med) => (
                                <div key={med.id} className="grid grid-cols-12 gap-2">
                                    <input
                                        aria-label="Medicine name"
                                        value={med.name}
                                        onChange={(e) => updateMedicine(med.id, 'name', e.target.value)}
                                        placeholder="Medicine"
                                        className={`${inputClass} col-span-5`}
                                    />
                                    <input
                                        aria-label="Dose"
                                        value={med.dose}
                                        onChange={(e) => updateMedicine(med.id, 'dose', e.target.value)}
                                        placeholder="Dose (1+0+1)"
                                        className={`${inputClass} col-span-3`}
                                    />
                                    <input
                                        aria-label="Duration"
                                        value={med.duration}
                                        onChange={(e) => updateMedicine(med.id, 'duration', e.target.value)}
                                        placeholder="5 days"
                                        className={`${inputClass} col-span-3`}
                                    />
                                    <button
                                        onClick={() => removeMedicine(med.id)}
                                        aria-label="Remove medicine"
                                        className="col-span-1 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-card-foreground" htmlFor="followup">
                            Follow-up
                        </label>
                        <select
                            id="followup"
                            value={followUp}
                            onChange={(e) => setFollowUp(e.target.value)}
                            className={inputClass}
                        >
                            {FOLLOW_UP_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>
                                    {o.label}
                                </option>
                            ))}
                        </select>
                        <p className="mt-1.5 text-xs text-muted-foreground">
                            A reminder is sent to the patient by SMS/WhatsApp before the follow-up date.
                        </p>
                    </div>
                </div>

                <div className="flex justify-end gap-3 border-t border-border p-5">
                    <button
                        onClick={onClose}
                        className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-card-foreground hover:bg-muted"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                        Save and complete
                    </button>
                </div>
            </div>
        </div>
    );
};

/* -------------------------------------------------------------------------- */
/*  Dashboard                                                                  */
/* -------------------------------------------------------------------------- */

const Doctor = () => {
    const [appointments, setAppointments] = useState([]);
    const [followUps, setFollowUps] = useState(INITIAL_FOLLOW_UPS);
    const [activity, setActivity] = useState(INITIAL_ACTIVITY);
    const [filter, setFilter] = useState('all');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [availability, setAvailability] = useState('');
    const [finishing, setFinishing] = useState(null);
    const [stats, setStats] = useState([])
    const [doctorName, setDoctorName] = useState('')
    const [doctorId, setDoctorId] = useState('')
    const [date, setDate] = useState('')
    const [page, setPage] = useState(1)
    const [totalAppointments, setTotalAppointments] = useState(0)
    const [totalPages,setTotalPages] = useState(0)

    const PAGE_LIMIT = 10;

    // get all appointments    
    const getAllAppointments = async () => {
        const response = await api.get(`/doctor/get/all/appointments`,
            {
                params: {
                    page,
                    limit: PAGE_LIMIT,
                    search: debouncedSearch,
                    status: filter,
                    date,
                },

            }
        )
        try {
            setAppointments(response.appointments)
            setTotalAppointments(response.totalAppointments.length)
            setTotalPages(response.totalPages)


            setStats([
                {
                    title: 'Total Appointments',
                    value: response.totalAppointments?.length ?? 0,
                    icon: CalendarDays
                },
                {
                    title: 'Waiting',
                    value: response.waiting?.length ?? 0,
                    icon: CalendarDays

                },
                {
                    title: 'Completed',
                    value: response.completed?.length ?? 0,
                    icon: CheckCheck

                }
            ])
        } catch (error) {
            console.log(error)
        }
    }


    useEffect(() => {
        getAllAppointments()
    }, [debouncedSearch, filter, page])


    const handlePreviousPage = () => {
        setPage((prev) => prev - 1)
    }

    const handleNextPage = () => {
        setPage((prev) => prev + 1)
    }



    const getFilterCount = (key) => {
        if (key === 'all') return totalAppointments;

        return appointments.filter((appointment) => appointment.status === key).length;

    };




    // get doctor's name 
    const getDoctorName = async () => {
        try {
            const response = await api.get('/doctor/get')
            console.log(response.user)
            setDoctorName(response.user[0].name)
            setDoctorId(response.user[0]._id)
            setAvailability(response.user[0].availability)
        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        getDoctorName()
    }, [])




    const updateDoctorStatus = async (status) => {
        try {
            const response = await api.patch(`/doctor/update-status/${doctorId}`,
                { status }
            )

            console.log(response)

            setAvailability(response.availability)



            console.log(response)
        } catch (error) {
            console.log(error)
        }
    }




    const logActivity = (text) =>
        setActivity((prev) => [{ id: crypto.randomUUID(), text, time: 'Just now' }, ...prev].slice(0, 6));

    const updateAppointment = (id, changes) =>
        setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, ...changes } : a)));

    /* Actions — swap the bodies for PATCH /appointments/:id/status */

    const completeConsultation = (payload) => {
        const appt = finishing;
        updateAppointment(appt.id, {
            status: 'completed',
            diagnosis: payload.diagnosis || 'Not recorded',
            notes: payload.notes,
            prescription: payload.prescription,
        });
        if (payload.followUpDays) {
            setFollowUps((prev) => [
                {
                    id: crypto.randomUUID(),
                    patient: appt.patient,
                    due: `In ${payload.followUpDays} days`,
                    note: payload.diagnosis || 'Follow-up visit',
                    reminded: false,
                },
                ...prev,
            ]);
        }
        logActivity(`Consultation with ${appt.patient} completed`);
        setFinishing(null);
    };



    const today = new Date().toLocaleDateString('en-PK', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });



    const handleLogout = async () => {
        try {
            const result = await api.post('/auth/logout')
            window.location.reload()

            console.log(result)
        } catch (error) {
            console.log(error)
        }

    }
    return (
        <div className="min-h-screen bg-background p-6 font-inter">
            {/* Header */}
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <Stethoscope size={24} className="text-primary" />
                        <h1 className="text-2xl font-semibold text-foreground">
                            {getGreeting()}, Dr {doctorName}
                        </h1>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                        {today} · Here's what's happening with your appointments today.
                    </p>
                </div>

                {/* Availability toggle — controls whether patients can book new slots */}

                <div className='flex items-center space-x-8 '>

                    <div
                        className="flex  rounded-lg border border-border bg-card p-1"
                    >
                        {AVAILABILITY_OPTIONS.map((opt) => (
                            <button
                                key={opt.key}
                                role="radio"
                                onClick={() => updateDoctorStatus(opt.key)}
                                className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition ${availability === opt.key
                                    ? 'bg-secondary text-primary'
                                    : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                                {opt.label}
                            </button>
                        ))}

                    </div>


                    <div className=''>

                        <button onClick={handleLogout}
                            className=' bg-red-500 text-white rounded-lg px-2.5 py-1.5 text-sm '>
                            logout
                        </button>
                    </div>
                </div>

            </div>

            {/* Stats */}
            <div className="grid  gap-5 grid-cols-3">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div key={stat.title} className="rounded-xl border border-border bg-card p-5">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                                    <h2 className="mt-2 text-2xl font-semibold text-card-foreground">{stat.value}</h2>
                                </div>
                                <div className="rounded-lg bg-secondary p-3">
                                    <Icon size={22} className="text-primary" />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>


            {/* Main Content */}
            <div className="mt-6 ">
                {/* Today's Appointments */}
                <div className="rounded-xl border border-border bg-card lg:col-span-2">
                    <div className="flex items-center justify-between border-b border-border p-5">
                        <div>
                            <h2 className="font-semibold text-card-foreground">Today's Appointments</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Your scheduled appointments for today.
                            </p>
                        </div>

                        <button className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80">
                            View all
                            <ArrowRight size={16} />
                        </button>
                    </div>

                    {/* Search + filters */}
                    <div className="space-y-3 border-b border-border p-5">
                        <div className="relative">
                            <Search
                                size={16}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                            />
                            <input
                                value={debouncedSearch}
                                onChange={(e) => setDebouncedSearch(e.target.value)}
                                placeholder="Search by patient or doctor"
                                aria-label="Search appointments"
                                className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            />
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {FILTERS.map((f) => (
                                <button
                                    key={f.key}
                                    onClick={() => setFilter(f.key)}
                                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${filter === f.key
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-muted text-muted-foreground hover:text-foreground'
                                        }`}
                                >
                                    {f.label} ({getFilterCount(f.key)})
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="divide-y divide-border">
                        {appointments?.length === 0 && (
                            <div className="p-8 text-center text-sm text-muted-foreground">
                                No appointments match this view. Try a different filter or search.
                            </div>
                        )}

                        {appointments?.map((appointment) => {
                            const status = STATUS_CONFIG[appointment.status];

                            return (
                                <div
                                    key={appointment._id}
                                    className="flex flex-col gap-3 p-5
                                     transition hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="rounded-full bg-secondary p-3">
                                            <UserRound size={20} className="text-primary" />
                                        </div>
                                        <div className=''>

                                            <h3 className="text-sm font-medium text-card-foreground">
                                                {appointment.name}
                                                <span className="ml-2 text-xs font-normal text-muted-foreground">
                                                    {appointment.phone}  {appointment.gender}
                                                </span>
                                            </h3>

                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 sm:justify-end">
                                        <div className="text-right">
                                            <p className="text-sm font-medium text-card-foreground">
                                                {formatDateTime(appointment.createdAt)}
                                            </p>
                                            <span
                                                className={`mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
                                            >
                                                {status.label}
                                            </span>
                                        </div>

                                        <button
                                            onClick={() => setFinishing(appointment)}
                                            className="rounded-lg border border-primary px-3 py-1.5 text-xs font-medium text-primary hover:bg-secondary"
                                        >
                                            Finish
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className='flex items-center justify-between p-5' >

                        <div className=''>
                            showing {appointments.length} {" "} of {totalAppointments}
                        </div>

                        <div className='flex gap-3 items-center '>
                            <button className='h-9 px-3 rounded-lg border border-border text-sm text-muted-foreground disabled:opacity-50 cursor-pointer' onClick={handlePreviousPage}
                                disabled={page === 1}
                            >prev</button>
                            {page}
                            <button className='h-9 px-3 rounded-lg border border-border text-sm text-muted-foreground disabled:opacity-50 cursor-pointer' onClick={handleNextPage}
                                disabled={page === totalPages}
                            >next</button>
                        </div>
                    </div>

                </div>


            </div>

            {finishing && (
                <ConsultationModal
                    appointment={finishing}
                    onClose={() => setFinishing(null)}
                    onSave={completeConsultation}
                />
            )}
        </div>
    );
};

export default Doctor;