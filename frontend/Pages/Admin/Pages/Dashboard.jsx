
import { api } from "../../../services/api";
import { useEffect, useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

import { formatPKR } from "../../../src/utils/FormatPKR";
import {
  CalendarDays,
} from "lucide-react";



const appointments = [
  {
    patient: "Ahmed Khan",
    doctor: "Dr. Ali Raza",
    time: "09:30 AM",
    type: "General Checkup",
    status: "Confirmed",
  },
  {
    patient: "Fatima Noor",
    doctor: "Dr. Sara Ahmed",
    time: "10:15 AM",
    type: "Dental",
    status: "Confirmed",
  },
  {
    patient: "Hassan Malik",
    doctor: "Dr. Hamza Shah",
    time: "11:00 AM",
    type: "Cardiology",
    status: "Pending",
  },
  {
    patient: "Ayesha Khan",
    doctor: "Dr. Sara Ahmed",
    time: "12:30 PM",
    type: "Follow Up",
    status: "Cancelled",
  },
  {
    patient: "Usman Ali",
    doctor: "Dr. Ali Raza",
    time: "02:00 PM",
    type: "General Checkup",
    status: "Confirmed",
  },
];

const doctors = [
  {
    name: "Dr. Ali Raza",
    specialty: "General Physician",
    appointments: 42,
  },
  {
    name: "Dr. Sara Ahmed",
    specialty: "Dentist",
    appointments: 38,
  },
  {
    name: "Dr. Hamza Shah",
    specialty: "Cardiologist",
    appointments: 31,
  },
  {
    name: "Dr. Maria Khan",
    specialty: "Dermatologist",
    appointments: 27,
  },
];

const FILTERS = [
  { label: "Today", value: "today" },
  { label: "Last 7 Days", value: "last7days" },
  { label: "Last 30 Days", value: "last14days" },
  { label: "This Month", value: "thismonth" },
  { label: "Last Month", value: "lastmonth" },
  { label: "Last 3 Months", value: "last3months" },
  { label: "Last 6 Months", value: "last6months" },
  { label: "This Year", value: "thisyear" },
  { label: "Last Year", value: "lastyear" },
];

const Dashboard = () => {

  const [filter, setFilter] = useState('today')
  const [totalAppointments, setTotalAppointments] = useState(0)
  const [totalPatients, setTotalPatients] = useState(0)
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [waiting,setWaiting] = useState('')
  const [completed,setCompleted] = useState('')



  const getActiveDoctors = async()=>{
    try {
      const response = await api.get('/dashboard/get-active-doctors')
      console.log(response)
    } catch (error) {
      console.log(error)
      
    }
  }



  useEffect(()=>{
    getActiveDoctors()

  },[])

  



  const getAllAppointments = async () => {
    try {
      const response = await api.get('/dashboard/get-stats', {
        params: {
          filter
        }
      })
      console.log(response)

      setTotalAppointments(response.appointments.length)
      setTotalPatients(response.appointments.length)
      setTotalRevenue(response.totalRevenue)
      setWaiting(response.waiting)
      setCompleted(response.completed)

      console.log(response)

    } catch (error) {
      console.log(error)
    }
  }


  useEffect(() => {
    getAllAppointments()
  }, [filter])

  return (
    <div className="w-full min-h-screen bg-background p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Welcome back, Admin. Here's what's happening today.
          </p>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-10 rounded-lg border border-border bg-card px-4 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
        >
          {FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-5 mb-6">

        <div
          className="bg-card border border-border rounded-xl p-5"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Total Appointments
              </p>

              <h2 className="text-2xl font-semibold text-foreground mt-2">
                {totalAppointments}
              </h2>
            </div>

            <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-primary">
              <CalendarDays />
            </div>
          </div>

        </div>

        <div
          className="bg-card border border-border rounded-xl p-5"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Total Patients
              </p>

              <h2 className="text-2xl font-semibold text-foreground mt-2">
                {totalPatients}
              </h2>
            </div>

            <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-primary">
              <CalendarDays />
            </div>
          </div>

        </div>

        <div
          className="bg-card border border-border rounded-xl p-5"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Total Revenue
              </p>

              <h2 className="text-2xl font-semibold text-foreground mt-2">
                {formatPKR(totalRevenue)}
              </h2>
            </div>

            <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-primary">
              <CalendarDays />
            </div>
          </div>

        </div>


      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">


        <div className="col-span-2 bg-card border border-border rounded-xl">

          <div className="p-5 border-b border-border">
            <h2 className="font-semibold text-foreground">
              Most Active Doctors
            </h2>

            <p className="text-xs text-muted-foreground mt-1">
              Doctors with the most appointments
            </p>
          </div>

          <div className="p-5 space-y-5">
            {doctors.map((doctor, index) => (
              <div
                key={doctor.name}
                className="flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-full bg-secondary text-primary flex items-center justify-center text-sm font-semibold">
                  {index + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {doctor.name}
                  </p>

                  <p className="text-xs text-muted-foreground truncate">
                    {doctor.specialty}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground">
                    {doctor.appointments}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    visits
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>




        {/* Appointment Status */}
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="mb-6">
            <h2 className="font-semibold text-foreground">
              Appointment Status
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Appointments breakdown
            </p>
          </div>

          <div className="flex justify-center mb-7">
            <div className="w-40 h-40 rounded-full border-[18px] border-primary relative flex items-center justify-center">
              <div className="text-center">
                <p className="text-2xl font-semibold">{totalAppointments}</p>
                <p className="text-xs text-muted-foreground">
                  Appointments
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <StatusRow
              label="Completed"
              value={completed?.length ?? 0}
              dot="bg-primary"
            />

            <StatusRow
              label="Waiting"
              value={waiting?.length ?? 0}
              dot="bg-yellow-500"
            />

          </div>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Recent Appointments */}
        <div className="col-span-3 bg-card border border-border rounded-xl overflow-hidden">

          <div className="flex items-center justify-between p-5 border-b border-border">
            <div>
              <h2 className="font-semibold text-foreground">
                Recent Appointments
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                Latest appointments in your clinic
              </p>
            </div>

            <button className="text-sm text-primary font-medium hover:underline">
              View all
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="px-5 py-3 font-medium text-muted-foreground">
                    Patient
                  </th>
                  <th className="px-5 py-3 font-medium text-muted-foreground">
                    Doctor
                  </th>
                  <th className="px-5 py-3 font-medium text-muted-foreground">
                    Time
                  </th>
                  <th className="px-5 py-3 font-medium text-muted-foreground">
                    Type
                  </th>
                  <th className="px-5 py-3 font-medium text-muted-foreground">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((appointment) => (
                  <tr
                    key={`${appointment.patient}-${appointment.time}`}
                    className="border-b border-border last:border-none hover:bg-muted/40"
                  >
                    <td className="px-5 py-4 font-medium text-foreground">
                      {appointment.patient}
                    </td>

                    <td className="px-5 py-4 text-muted-foreground">
                      {appointment.doctor}
                    </td>

                    <td className="px-5 py-4 text-muted-foreground">
                      {appointment.time}
                    </td>

                    <td className="px-5 py-4 text-muted-foreground">
                      {appointment.type}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={appointment.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        
      </div>

    </div>
  );
};

const StatusRow = ({ label, value, dot }) => {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full ${dot}`} />
        <span className="text-sm text-foreground">{label}</span>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">{value}</span>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const styles = {
    Confirmed: "bg-green-100 text-green-700",
    Pending: "bg-yellow-100 text-yellow-700",
    Cancelled: "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${styles[status]
        }`}
    >
      {status}
    </span>
  );
};

export default Dashboard;
