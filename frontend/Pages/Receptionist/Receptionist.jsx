import Modal from '@mui/material/Modal';
import { Autocomplete, TextField } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatPKR } from '../../src/utils/FormatPKR';
import {
    CalendarDays,
    Hourglass,
    UserRound,
    CalendarPlus,
    Search,
    X,
    Phone,
    ClipboardList,
    Stethoscope,
    LogOut,
    CheckCheck,
    Loader
} from 'lucide-react';

import { api } from '../../services/api';
import { useEffect } from 'react';

/* -------------------------------------------------------------------------- */
/*  Display config (presentation only)                                         */
/* -------------------------------------------------------------------------- */

const STATUS_CONFIG = {
    waiting: { label: 'Waiting', className: 'bg-amber-100 text-amber-700' },
    completed: { label: 'Completed', className: 'bg-green-100 text-green-700' },
    cancelled: { label: 'Cancelled', className: 'bg-muted text-muted-foreground line-through' },
};



const AVAILABILITY_CONFIG = {
    available: { label: 'Available', dot: 'bg-green-500' },
    break: { label: 'On break', dot: 'bg-amber-500' },
    off: { label: 'Off duty', dot: 'bg-red-500' },
};


const GENDER = [
    {
        id: 1,
        gender: 'male',
    },
    {
        id: 2,
        gender: 'female',
    },
    {
        id: 3,
        gender: 'other',
    },
]

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const inputClass =
    'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20';



const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
};




/* -------------------------------------------------------------------------- */
/*  Shared UI                                                                  */
/* -------------------------------------------------------------------------- */

const Field = ({ label, htmlFor, children }) => (
    <div>
        <label className="mb-1.5 block text-sm font-medium text-card-foreground" htmlFor={htmlFor}>
            {label}
        </label>
        {children}
    </div>
);




/* -------------------------------------------------------------------------- */
/*  Booking modal (appointment details + payment in one place)                 */
/* -------------------------------------------------------------------------- */
const BookingModal = ({ doctors, open, onClose, onSubmit, isSubmitting, submitError, onDoctorSearch }) => {

    const [form, setForm] = useState({
        name: '',
        phone: '',
        doctorId: '',
        doctorName: '',
        consultationFee: '',
        gender: 'male'
    });

    const doctor = doctors.find((item) => item._id === form.doctorId);

    useEffect(() => {

        if (open) setForm({ name: '', phone: '', doctorId: doctors[0]?._id || '', gender: 'male' });
        onDoctorSearch('')


    }, [open]);



    const handleSubmit = (event) => {
        event.preventDefault();


        if (doctor)
            onSubmit(
                {
                    name: form.name.trim(),
                    phone: form.phone.trim(),
                    gender: form.gender,
                    doctorId: doctor._id,
                    doctorName: doctor.name,
                    consultationFee: doctor.consultationFee
                });
    };


    return (
        <Modal
            open={open}
            onClose={onClose}
            className="flex items-center justify-center p-4"
        >
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-border bg-card outline-none">
                {/* Header */}
                <div className="flex items-start justify-between border-b border-border p-5">
                    <div>
                        <h2 id="booking-modal-title" className="font-semibold text-card-foreground">
                            New appointment
                        </h2>
                        <p id="booking-modal-description" className="mt-1 text-sm text-muted-foreground">
                            Book an appointment and receive payment.
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="cursor-pointer rounded-lg p-2 text-muted-foreground hover:bg-muted"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} className="p-5">
                    <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Patient name" htmlFor="bk-name">
                                <input
                                    id="bk-name"
                                    placeholder="e.g. Ali Khan"
                                    className={inputClass}
                                    value={form.name}
                                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                                    required

                                />
                            </Field>
                            <Field label="Mobile number" htmlFor="bk-phone">
                                <input
                                    id="bk-phone"
                                    placeholder="0300-1234567"
                                    inputMode="tel"
                                    className={inputClass}
                                    value={form.phone}
                                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                                    required
                                />
                            </Field>
                        </div>

                        <div className="grid gap-4 grid-cols-2">

                            <Field label="Doctor" htmlFor="bk-doctor">
                                <Autocomplete
                                    options={doctors}
                                    value={doctors.find((d) => d._id === form.doctorId) || null}
                                    onInputChange={(event, value, reason) => {
                                        if (reason === 'input' || reason === 'clear') {
                                            onDoctorSearch(value);
                                        }
                                    }}
                                    onChange={(event, doctor) =>
                                        setForm({
                                            ...form,
                                            doctorId: doctor?._id || '',
                                        })
                                    }
                                    getOptionLabel={(doctor) =>
                                        `${doctor.name} — ${doctor.specialization}`
                                    }
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            placeholder="Search doctor"
                                            size="small"

                                        />

                                    )}

                                />


                            </Field>

                            <Field label="Gender" htmlFor="bk-gender">
                                <select id='bk-gender' className={inputClass} value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}>

                                    {
                                        GENDER.map((g) => (
                                            <option key={g.id}>
                                                {g.gender}
                                            </option>

                                        ))

                                    }

                                </select>

                            </Field>


                            <TextField
                                label="Consultation Fee"
                                value={
                                    doctors.find((doctor) => doctor._id ===
                                     form.doctorId)?.consultationFee ?? ''
                                }
                                size="small"
                                fullWidth
                                InputProps={{
                                    readOnly: true,
                                }}
                            />

                        </div>



                        {submitError && <p role="alert" className="text-sm text-red-600">{submitError}</p>}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 border-t border-border p-5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg border border-border px-4 py-2 text-sm font-medium text-card-foreground hover:bg-muted"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || doctors.length === 0}
                            className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                        >
                            {isSubmitting ? 'Booking...' : 'Book appointment'}
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
    );
};



const Receptionist = () => {
    const navigate = useNavigate()

    /* Simple modal state: true opens the booking modal, false closes it */
    const [showBooking, setShowBooking] = useState(false);
    const [isBooking, setIsBooking] = useState(false);
    const [bookingError, setBookingError] = useState('');
    const [receptionistName, setReceptionistName] = useState('');
    const [statCards, setStatCards] = useState([
        { title: "Today's Appointments", value: 12, icon: CalendarDays },
        { title: 'Waiting Now', value: 5, icon: Hourglass },
        { title: 'Completed', value: 5, icon: CheckCheck },
    ]);
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [page, setPage] = useState(1)
    const limit = 10
    const [search, setSearch] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [totalPages, setTotalPages] = useState(1)
    const [totalAppointments, setTotalAppointments] = useState(0)
    const [doctorSearch, setDoctorSearch] = useState('');
    const [sideDoctorSearch, setSideDoctorSearch] = useState([])
    const [sideDoctors, setSideDoctors] = useState([])
    const [sideTotalDoctors, setSideTotalDoctors] = useState('')
    const [sideTotalPages, setSideTotalPages] = useState(0)
    const [sideLoading, setSideLoading] = useState(false)
    const [loading, setLoading] = useState(false)
    const [sidePage, setSidePage] = useState(1)
    const [sideDoctorError, setSideDoctorError] = useState('')
    const [waitingAppointments, setWaitingAppointments] = useState('')





    const dateLabel = new Date().toLocaleDateString('en-PK', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });



    // get receptionist 

    const getReceptionist = async () => {
        try {
            const response = await api.get(`/staff/get/receptionist`)
            setReceptionistName(response.name)

        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        getReceptionist()
    }, [])


    // get all doctors
    const getAllDoctors = async () => {
        setLoading(true)
        try {
            const response = await api.get(`/staff/get-all/doctors?page=${page}&limit=${limit}&search=${doctorSearch}`);

            console.log(response)
            setDoctors(response.doctors)
            setSideTotalDoctors(response.totalDoctors)
            setLoading(false)
        } catch (error) {
            setLoading(false)
            console.log(error)
        }
    }


    useEffect(() => {
        const timer = setTimeout(() => {
            getAllDoctors()

        }, 500);

        return () => clearTimeout(timer)

    }, [doctorSearch])


    const getAllSideDoctors = async () => {
        try {
            setSideLoading(true)

            const response = await api.get(`/staff/get-all/doctors?page=${sidePage}&limit=${limit}&search=${sideDoctorSearch}`)
            console.log(response)

            setWaitingAppointments(response.waiting)
            setSideDoctors(response.doctors)
            setSideTotalDoctors(response.totalDoctors)
            setSideTotalPages(response.totalPages)
            setSideLoading(false)

        } catch (error) {
            setSideDoctorError(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Could not load doctors."
            );
            console.log(error)
            setSideLoading(false)
        }
    }

    useEffect(() => {

        const timer = setTimeout(() => {
            getAllSideDoctors()
        }, 500);

        return () => clearTimeout(timer)
    }, [sideDoctorSearch, sidePage])


    const previousSidePage = () => {
        setSidePage((prev) => prev - 1)

    }

    const nextSidePage = () => {
        setSidePage((prev) => prev + 1)
    }


    // appointment api call
    const handleAppointment = async (appointmentData) => {
        setIsBooking(true);
        setBookingError('');
        try {
            const response = await api.post('/receptionist/appointment/create', appointmentData);
            handleGetAllAppointments()
            console.log('Appointment booked:', response);


            setShowBooking(false);
        } catch (error) {
            setBookingError(error.response?.data?.message || error.response?.data?.error || 'Could not book the appointment. Please try again.');
        } finally {
            setIsBooking(false);
        }
    }

    // get all appointments
    const handleGetAllAppointments = async () => {
        try {
            const response = await api.get(`/receptionist/appointment/get/today?page=${page}&limit=${limit}&search=${debouncedSearch}`)
            console.log(response)

            setAppointments(response.appointments)
            setTotalPages(response.totalPages)
            setTotalAppointments(response.totalAppointments ?? 0)


            const getWaitingStatus = response.appts.filter((appt) => (
                appt.status === 'waiting'
            ))


            const getCompletedStatus = response.appts.filter((appt) => (
                appt.status === 'completed'
            ))

            console.log(getCompletedStatus)


            setStatCards([
                    {
                    title: "Today's Appointments",
                    value: response.appts?.length ?? 0,
                    icon: CalendarDays
                },
                {
                    title: "Waiting Now",
                    value: getWaitingStatus?.length,
                    icon: CalendarDays
                },
                {
                    title: "Completed",
                    value: getCompletedStatus?.length,
                    icon: CheckCheck
                },
            ])


        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        handleGetAllAppointments()
    }, [debouncedSearch, page])

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
        }, 500);

        return () => clearTimeout(timer);

    }, [search]);

    const handleLogout = async () => {
        try {
            const result = await api.post('/auth/logout')
            console.log(result)
            window.location.reload()

        } catch (error) {
            console.log(error)
        }
    }

    // previous and next page 

    const handlePreviousPage = () => {
        setPage((prev) => prev - 1)

    }


    const handleNextPage = () => {
        setPage((prev) => prev + 1)
    }




    return (
        <div className="min-h-screen bg-background p-6 font-inter">
            {/* Header */}
            <div className="mb-8 flex gap-4 flex-row items-start justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <ClipboardList size={24} className="text-primary" />
                        <h1 className="text-2xl font-semibold text-foreground">
                            {getGreeting()}, {receptionistName}
                        </h1>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                        {dateLabel} · Manage arrivals and bookings for today.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">

                    <button
                        onClick={() => navigate('/receptionist/appointments')}
                        className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted cursor-pointer"
                    >
                        <ClipboardList size={16} />
                        All appointments
                    </button>

                    <button
                        onClick={() => setShowBooking(true)}
                        className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 cursor-pointer "
                    >
                        <CalendarPlus size={16} />
                        New appointment
                    </button>
                    <button
                        onClick={handleLogout}
                        aria-label="Log out"
                        className="group ml-2 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 transition-all duration-200  focus:outline-none  cursor-pointer"
                    >
                        <LogOut
                            size={16}
                            className="transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                        Logout
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid  gap-5 grid-cols-3">
                {statCards.map((stat) => {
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
            <div className="mt-6 grid  gap-6 grid-cols-3">
                {/* Today's appointments */}
                <div className="rounded-xl border border-border bg-card col-span-2">
                    <div className="border-b border-border p-5">
                        <h2 className="font-semibold text-card-foreground">Today's Appointments</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Check patients in as they arrive.
                        </p>
                    </div>

                    <div className="space-y-3 border-b border-border p-5">
                        <div className="flex  gap-3 flex-row">
                            <div className="relative flex-1">
                                <Search
                                    size={16}
                                    className=" absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                />
                                <input
                                    placeholder="Search by patient name or phone"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full rounded-lg border outline-none border-border bg-background py-2 pl-9 pr-3 text-sm text-foreground  focus:border-primary 
                                    focus:ring-2 focus:ring-primary/10"
                                />
                            </div>

                            <select
                                className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                                onChange={(e) => setSearch(e.target.value)}
                            >
                                <option value="">All doctors</option>

                                {doctors.map((d) => (
                                    <option
                                        key={d._id}
                                        value={d.name}
                                    >

                                        {d.name}
                                    </option>
                                ))}
                            </select>

                        </div>

                    </div>

                    <div className="divide-y divide-border ">
                        {appointments.length === 0 && (
                            <div className="p-8 text-center text-sm text-muted-foreground">
                                No appointments match this view. Try a different filter, or book a new appointment.
                            </div>
                        )}

                        {appointments.map((appt) => {
                            const status = STATUS_CONFIG[appt.status]
                            return (
                                <div
                                    key={appt._id}
                                    className="flex flex-col gap-3 p-5 transition hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="rounded-full bg-secondary p-3">
                                            <UserRound size={20} className="text-primary" />
                                        </div>

                                        <div>
                                            <h3 className="text-sm font-medium text-card-foreground">
                                                {appt.name}

                                            </h3>
                                            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                                                <Stethoscope size={12} />
                                                {appt.doctorName}
                                            </p>
                                            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                                <Phone size={12} />
                                                {appt.phone}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                                        <div className="text-right">
                                            <p className="text-sm font-medium text-card-foreground">
                                                {new Date(appt.date).toLocaleString("en-PK", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                    hour12: true
                                                })}
                                            </p>
                                            <div className="mt-1 flex items-center justify-end gap-1.5">
                                                <span
                                                    className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
                                                >
                                                    {status.label}
                                                </span>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className='px-8 py-4 flex items-center justify-between gap-3 border-border border-t '>
                        <p className="text-sm text-muted-foreground">
                            <span className="font-medium text-foreground">
                                Showing {appointments.length} </span> {' '}
                            <span className="font-medium text-foreground">of</span> {' '}
                            <span className='font-medium text-foreground'>
                                {totalAppointments}{" "} </span>
                        </p>

                        <div className=' flex gap-3'>

                            <button className='h-9 px-3 rounded-lg border border-border text-sm text-muted-foreground disabled:opacity-50 cursor-pointer'
                                onClick={handlePreviousPage}
                                disabled={page === 1}
                            >previous</button>
                            <button className="h-9 w-9 px-3 rounded-lg bg-primary text-primary-foreground text-sm "
                            >

                                {page}

                            </button>
                            <button className='h-9 px-3 rounded-lg border border-border text-sm text-muted-foreground  cursor-pointer disabled:opacity-50'
                                onClick={handleNextPage}
                                disabled={page === totalPages}

                            >next</button>
                        </div>




                    </div>
                </div>

                {/* Right rail */}
                <div className="space-y-6">
                    {/* Doctors on duty */}
                    <div className="rounded-xl border border-border bg-card p-5">
                        <h2 className="font-semibold text-card-foreground">Doctors on Duty</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Availability is set by each doctor.</p>
                        <input type="text" placeholder='search doctors'
                            className='rounded-lg outline-none border border-border text-sm font-primary focus:border-primary focus:ring-2 focus:ring-primary/10
                        bg-background px-4 py-1 mt-3 w-full 
                        '
                            value={sideDoctorSearch}
                            onChange={(e) => setSideDoctorSearch(e.target.value)}
                        />

                        <div className="mt-4 space-y-4">

                            {sideLoading ? (
                                <div className='flex justify-center'>

                                    <Loader size={30} className='animate-spin text-primary text-center' />
                                </div>
                            ) :
                                sideDoctorError ? (
                                    <>
                                        <span className=' text-sm text-muted-foreground'> {sideDoctorError}</span>
                                        <button
                                            onClick={getAllSideDoctors}
                                            className=" text-sm text-primary hover:underline cursor-pointer">Retry</button>
                                    </>
                                ) :

                                    sideDoctors.map((d) => {
                                        const availability = AVAILABILITY_CONFIG[d.availability] || AVAILABILITY_CONFIG.off;
                                        return (
                                            <div key={d._id} className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium text-card-foreground">
                                                        {d.name}
                                                    </p>
                                                    <p className="truncate text-xs text-muted-foreground">
                                                        {d.specialization} · {formatPKR(d.consultationFee)}
                                                    </p>
                                                </div>
                                                <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-card-foreground">
                                                    <span className={`h-2 w-2 rounded-full ${availability.dot}`} />
                                                    {availability.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                        </div>

                        <div className='flex items-center justify-between my-4 ' >
                            <div>
                                showing {sideDoctors?.length} of {sideTotalDoctors}
                            </div>

                            <div className='flex items-center gap-2'>

                                <button onClick={previousSidePage}
                                    className='h-9 px-3 rounded-lg border border-border text-sm text-muted-foreground disabled:opacity-50 cursor-pointer'
                                    disabled={sidePage === 1}
                                >
                                    previous
                                </button>
                                {sidePage}
                                <button onClick={nextSidePage}
                                    className='h-9 px-3 rounded-lg border border-border text-sm text-muted-foreground disabled:opacity-50 cursor-pointer'
                                    disabled={sidePage === sideTotalPages}

                                >nextpage</button>
                            </div>

                        </div>
                    </div>



                </div>
            </div>

            {/* Modal */}
            <BookingModal
                open={showBooking}
                doctors={doctors}
                onClose={() => setShowBooking(false)}
                onSubmit={handleAppointment}
                isSubmitting={isBooking}
                submitError={bookingError}
                onDoctorSearch={setDoctorSearch}
            />
        </div>
    );
};

export default Receptionist;