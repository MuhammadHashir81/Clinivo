import  { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Loader } from "lucide-react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Mail,
  Phone,
  X,
  Clock3,
  Eye,
  EyeOff,
} from "lucide-react";

import {
  Modal,
  Box,
  TextField,
  MenuItem,
} from "@mui/material";
import { api } from "../../../services/api";
import toast, { Toaster } from 'react-hot-toast';



/* =========================================================
   RECEPTIONISTS COMPONENT  
========================================================= */




const Receptionists = () => {

  const [search, setSearch] = useState("");
  const [receptionists, setReceptionists] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalReceptionists, setTotalReceptionists] = useState(0)
  const [staffId, setStaffId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [activeReceptionists, setActiveReceptionists] = useState(0)
  const [inactiveReceptionists, setInActiveReceptionists] = useState(0)

  const [openUpdateModal, setOpenUpdateModal] = useState(false)


  const [showPassword, setShowPassword] = useState(false);

  const shifts = [
    "morning",
    "evening",
  ];


  const limit = 10

  const [openModal, setOpenModal] =
    useState(false);


  const [receptionistForm, setReceptionistForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    shift: "",
    role: "receptionist"
  });


  const [updateForm, setUpdateForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    shift: "",
    role: "",
  });



  const handleCreateReceptionist = async (e) => {
  console.log('clickng')
    e.preventDefault();

    try {
      const response = await api.post('/staff/create', receptionistForm)
      getAllReceptionists()
      toast.success(response.success)
      handleCloseModal();
    } catch (error) {
      toast.error(error?.response?.data?.error)
      console.log(error)
      // console.log(error.response.data.error)
    }

    console.log(receptionistForm)

  };



  const getAllReceptionists = async () => {
    setLoading(true)
    try {
      const result = await api.get(`/staff/get-all-receptionists?page=${page}&limit=${limit}&search=${search}`)
      setReceptionists(result.receptionists)
      setTotalReceptionists(result.totalReceptionists)
      setTotalPages(result.totalPages)
      console.log(result)
      setLoading(false)
    } catch (error) {
      console.log(error)
      setLoading(false)
    }
  }


  useEffect(() => {
    getAllReceptionists()
  }, [search, page])


  const getAllReceptionistsStats = async () => {
    try {
      const result = await api.get(`/staff/get/all/stats/receptionists`)
      setTotalReceptionists(result.stats.totalReceptionists ?? 0)
      setActiveReceptionists(result.stats.activeReceptionists ?? 0)
      setInActiveReceptionists(result.stats.inactiveReceptionists ?? 0)

      console.log(result.stats)

    } catch (error) {
      console.log(error)
    }

  }


  useEffect(() => {
    getAllReceptionistsStats()
  }, [receptionists])


  // previous-next pages

  const previousPage = () => {
    setPage(page - 1)
  }

  const nextPage = () => {
    setPage(page + 1)
  }


  const handleReceptionistChange = (e) => {

    const {
      name,
      value,
    } = e.target;


    setReceptionistForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  /* =======================================================
     CLOSE MODAL
  ======================================================= */

  const handleCloseModal = () => {

    setOpenModal(false);

    setReceptionistForm({
      name: "",
      email: "",
      phone: "",
      shift: "",
      password: "",
      role: "receptionist"
    });
  };



  //update receptionist 
  const handleOpenUpdateModal = (receptionist) => {
    setUpdateForm({
      name: receptionist.name ?? "",
      email: receptionist.email ?? "",
      phone: receptionist.phone ?? "",
      shift: receptionist.shift ?? "",
      password: receptionist.password ?? "",
      role: 'receptionist'

    })
    setStaffId(receptionist._id)
    setOpenUpdateModal(true)
  }


  // delete receptionist 
  const handleDelete = async (receptionist) => {
    try {
      const result = await Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!",
      });

      if (result.isConfirmed) {
        const response = await api.delete(`/staff/delete/${receptionist._id}`);

        await Swal.fire({
          title: "Deleted!",
          text: response.success,
          icon: "success",
        });
        getAllReceptionists()

        // Refresh your staff list here if needed
      }
    } catch (error) {
      console.log(error);

      Swal.fire({
        title: "Error!",
        text: error.response?.data?.error || "Failed to delete staff.",
        icon: "error",
      });
    }
  };


  const handleCloseUpdateModal = () => {
    setOpenUpdateModal(false)

  }

  const handleSubmitUpdate = async (e) => {
    e.preventDefault();

    try {
      const response = await api.patch(`/staff/update/${staffId}`, updateForm)
      toast.success(response.success)
      getAllReceptionists()
      handleCloseUpdateModal()
    } catch (error) {
      toast.error(error.response?.data?.error || "Something went wrong")
      console.log(error.response?.data || error)
    }
  }
  const handleUpdateChange = (e) => {
    const { name, value } = e.target;

    setUpdateForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }



  const handleStatusChange
   = async (id, newStatus) => {
    console.log(id)
    try {
      const updatedReceptionist = await api.patch(
        `/receptionist/update-status/${id}`,
        { status: newStatus }
      );

      setReceptionists((prev) =>
        prev.map((receptionist) =>
          receptionist._id === id
            ? {
              ...receptionist,
              status: updatedReceptionist.status,
            }
            : receptionist
        )
      );


    } catch (error) {


      toast.error(
        error.response?.data?.error ||
        "Something went wrong while updating status"
      );
    }
  };

  return (

    <div className="w-full min-h-screen bg-background p-6 lg:p-8">
      <Toaster />

      {/* ===================================================
          HEADER
      =================================================== */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">

        <div>

          <h1 className="text-2xl font-semibold text-foreground">
            Receptionists
          </h1>

          <p className="text-sm text-muted-foreground mt-1">
            Manage reception staff, shifts and appointment activity.
          </p>

        </div>


        {/* ADD RECEPTIONIST */}

        <button
          onClick={() => setOpenModal(true)}
          className="cursor-pointer inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition"
        >

          <Plus size={18} />
          Add Receptionist
        </button>

      </div>


      {/* ===================================================
          STATISTICS
      =================================================== */}

      <div className="grid grid-cols-3 gap-5 mb-6">


        <StatCard
          title="Total Receptionists"
          value={totalReceptionists}
          icon={Users}
        />


        <StatCard
          title="Active Receptionists"
          value={activeReceptionists}
          icon={UserCheck}
        />


        <StatCard
          title="Inactive Receptionists"
          value={inactiveReceptionists}
          icon={UserX}
        />



      </div>


      {/* ===================================================
          TABLE CARD
      =================================================== */}

      <div className="bg-card border border-border rounded-xl overflow-hidden">


        {/* =================================================
            FILTERS
        ================================================= */}

        <div className="p-5 border-b border-border">

          <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">


            {/* SEARCH */}

            <div className="relative w-full lg:max-w-md">

              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />

              <input
                type="text"
                placeholder="Search receptionists..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                className="w-full h-10 pl-10 pr-4 rounded-lg border border-border 
                bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />

            </div>



          </div>

        </div>


        {/* =================================================
            TABLE
        ================================================= */}

        <div className="overflow-x-auto">

          <table className="w-full text-sm">


            {/* TABLE HEADER */}

            <thead>

              <tr className="border-b border-border text-left text-muted-foreground">

                <th className="px-5 py-3 font-medium text-muted-foreground">
                  Receptionist
                </th>


                <th className="px-5 py-3 font-medium text-muted-foreground">
                  Contact
                </th>


                <th className="px-5 py-3 font-medium text-muted-foreground">
                  Shift
                </th>




                <th className="px-5 py-3 font-medium text-muted-foreground">
                  Joined
                </th>

                <th className="px-5 py-3 font-medium text-muted-foreground">
                  Status

                </th>


                <th className="px-5 py-3">
                  actions
                </th>


              </tr>

            </thead>


            {/* TABLE BODY */}

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <Loader
                        size={30}
                        className="animate-spin text-primary"
                      />

                    </div>
                  </td>
                </tr>
              ) :


                receptionists.length > 0 ? (

                  receptionists.map(
                    (receptionist) => (

                      <tr
                        key={receptionist._id}
                        className="border-b border-border last:border-none hover:bg-muted/40 transition"
                      >


                        {/* RECEPTIONIST */}

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-3">


                            <div className="w-10 h-10 rounded-full bg-secondary text-primary flex items-center justify-center font-semibold">

                              {getInitials(
                                receptionist.name
                              )}

                            </div>


                            <div>

                              <p className="font-medium text-foreground">
                                {receptionist.name}
                              </p>


                            </div>


                          </div>

                        </td>


                        {/* CONTACT */}

                        <td className="px-5 py-4">

                          <div className="space-y-1">


                            <div className="flex items-center gap-2 text-xs text-muted-foreground">

                              <Mail size={13} />

                              {receptionist.email}

                            </div>


                            <div className="flex items-center gap-2 text-xs text-muted-foreground">

                              <Phone size={13} />

                              {receptionist.phone}

                            </div>


                          </div>

                        </td>


                        {/* SHIFT */}

                        <td className="px-5 py-4">

                          <span className="inline-flex items-center gap-2 text-foreground">

                            <Clock3
                              size={15}
                              className="text-muted-foreground"
                            />

                            {receptionist.shift}

                          </span>

                        </td>

                        {/* JOINED */}

                        <td className="px-5 py-4 text-muted-foreground">

                          {new Date(receptionist.date).toLocaleDateString('en-GB')}

                        </td>



                        {/* STATUS */}

                        


                        {/* ACTIONS */}

                        <td className="px-5 py-4">
                          <button
                            className="cursor-pointer text-blue-500"
                            onClick={() => handleOpenUpdateModal(receptionist)}
                          >
                            edit
                          </button>

                          {" "}

                          <button
                            type="button"
                            className="cursor-pointer text-red-500"
                            onClick={() => handleDelete(receptionist)}
                          >
                            delete
                          </button>




                        </td>

                        <td className="px-5 py-4">

                          <TextField
                            select
                            size="small"
                            value={receptionist.status || "active"}
                            onChange={(e) =>
                            handleStatusChange(receptionist._id, e.target.value)
                          }
                            sx={{
                              minWidth: 140,
                              "& .MuiOutlinedInput-root": {
                                borderRadius: "8px",
                                fontSize: "13px",
                                backgroundColor: "#fff",
                              },
                              "& .MuiSelect-select": {
                                padding: "8px 12px",
                              },
                            }}
                          >
                            <MenuItem value="active">
                              <span className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-500" />
                                active
                              </span>
                            </MenuItem>

                            <MenuItem value="inactive">
                              <span className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-gray-500" />
                                inactive
                              </span>
                            </MenuItem>

                          </TextField>
                        </td>


                      </tr>

                    )
                  )

                ) : (


                  /* NO RESULTS */

                  <tr>

                    <td
                      colSpan="7"
                      className="px-5 py-12 text-center"
                    >

                      <div className="flex flex-col items-center">


                        <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-muted-foreground mb-3">

                          <Users size={22} />

                        </div>


                        <p className="font-medium text-foreground">
                          No receptionists found
                        </p>


                        <p className="text-sm text-muted-foreground mt-1">
                          Try changing your search or filter.
                        </p>


                      </div>

                    </td>

                  </tr>

                )}

            </tbody>

          </table>

        </div>


        {/* =================================================
            PAGINATION
        ================================================= */}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-4 border-t border-border">


          <p className="text-sm text-muted-foreground">

            Showing{" "}

            <span className="font-medium text-foreground">

              {receptionists.length}

            </span>{" "}

            of{" "}

            <span className="font-medium text-foreground">

              {totalReceptionists}

            </span>{" "}

            receptionists

          </p>


          <div className="flex items-center gap-2">


            <button
              disabled={page === 1}
              onClick={previousPage}
              className="h-9 px-3 rounded-lg border border-border text-sm text-muted-foreground disabled:opacity-50"
            >
              Previous
            </button>


            <button className="h-9 min-w-9 px-3 rounded-lg bg-primary text-primary-foreground text-sm">
              {page}
            </button>


            <button
              className="h-9 px-3 rounded-lg border border-border text-sm hover:bg-muted"
              onClick={nextPage}
              disabled={page === totalPages}
            >

              Next
            </button>


          </div>

        </div>


      </div>


      {/* ===================================================
          CREATE RECEPTIONIST MODAL
      =================================================== */}

      <Modal
        open={openModal}
        onClose={handleCloseModal}
        aria-labelledby="create-receptionist-modal"
      >

        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",

            width: {
              xs: "92%",
              sm: "600px",
              md: "650px",
            },

            maxHeight: "90vh",
            overflowY: "auto",

            bgcolor: "background.paper",

            borderRadius: "12px",

            boxShadow: 24,

            outline: "none",
          }}
        >


          {/* =================================================
              MODAL HEADER
          ================================================= */}

          <div className="flex items-center justify-between px-6 py-5 border-b border-border">
            <div>
              <h2
                id="create-receptionist-modal"
                className="text-lg font-semibold text-foreground"
              >
                Add New Receptionist
              </h2>


              <p className="text-sm text-muted-foreground mt-1">
                Add a new receptionist to your Clinivo system.
              </p>

            </div>


            <button
              type="button"
              onClick={handleCloseModal}
              className="p-2 rounded-lg hover:bg-muted transition"
            >

              <X
                size={20}
                className="text-muted-foreground cursor-pointer cursor-pointer"
              />

            </button>


          </div>


          {/* =================================================
              FORM
          ================================================= */}

          <form
            onSubmit={
              handleCreateReceptionist
            }
          >


            <div className="p-6 space-y-6">


              {/* BASIC INFORMATION */}

              <div>

                <h3 className="text-sm font-semibold text-foreground mb-4">
                  Basic Information
                </h3>


                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">


                  {/* NAME */}

                  <input
                    required
                    label="Full Name"
                    name="name"
                    value={
                      receptionistForm.name
                    }
                    onChange={
                      handleReceptionistChange
                    }
                    placeholder="receptionist"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 "

                  />


                  {/* EMAIL */}

                  <input
                    required
                    type="email"
                    label="Email Address"
                    name="email"
                    value={
                      receptionistForm.email
                    }
                    onChange={
                      handleReceptionistChange
                    }
                    placeholder="receptionist@clinivo.pk"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />


                  {/* PHONE */}

                  <input
                    required
                    label="Phone Number"
                    name="phone"
                    value={
                      receptionistForm.phone
                    }
                    onChange={
                      handleReceptionistChange
                    }
                    placeholder="+92 300 1234567"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />

                  {/* PASSWORD */}
                  <div className="relative" >



                    <input
                      required
                      label="Password"
                      name="password"
                      type={showPassword ? "text" : "password"}

                      value={
                        receptionistForm.password
                      }
                      onChange={
                        handleReceptionistChange
                      }
                      placeholder="*******"
                      size="small"

                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                    {
                      showPassword ? (
                      
                        <EyeOff
                          size={18}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground cursor-pointer"
                          onClick={() => setShowPassword(false)}
                        />

                        
                      ) : (
                      <Eye
                          size={18}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground cursor-pointer"
                          onClick={() => setShowPassword(true)}
                        />



                      )

                    }
                  </div>



                  {/* SHIFT */}

                  <TextField
                    select
                    fullWidth
                    required
                    label="Shift"
                    name="shift"
                    value={
                      receptionistForm.shift
                    }
                    onChange={
                      handleReceptionistChange
                    }
                    size="small"
                    sx={{
                      minWidth: 140,
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "8px",
                        fontSize: "13px",
                        borderColor: "#e5e7ea",
                        backgroundColor: "#fff",
                      },
                      "& .MuiSelect-select": {
                        padding: "8px 12px",
                      },
                    }}
                  >

                    {shifts.map(
                      (shift) => (

                        <MenuItem
                          key={shift}
                          value={shift}

                        >

                          <span className="flex items-center gap-2">
                            {shift}
                          </span>
                        </MenuItem>

                      )
                    )}

                  </TextField>


                </div>

              </div>


              {/* ACCOUNT INFORMATION */}




              {/* INFO BOX */}

              <div className="rounded-lg bg-secondary/60 border border-border p-4">

                <div className="flex gap-3">


                  <div className="w-9 h-9 shrink-0 rounded-lg bg-background flex items-center justify-center text-primary">

                    <Users size={18} />

                  </div>


                  <div>

                    <p className="text-sm font-medium text-foreground">
                      Receptionist permissions
                    </p>


                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">

                      Receptionists can manage patients,
                      create and update appointments,
                      and handle basic front-desk operations.

                    </p>

                  </div>


                </div>

              </div>


            </div>


            {/* =================================================
                MODAL FOOTER
            ================================================= */}

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-muted/20">


              <button
                type="button"
                onClick={handleCloseModal}
                className="cursor-pointer h-10 px-4 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition"
              >
                Cancel
              </button>


              <button
                type="submit"
                className="cursor-pointer h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition inline-flex items-center gap-2"
              >

                <Plus size={17} />

                Create Receptionist

              </button>


            </div>


          </form>


        </Box>

      </Modal>

      {/* update modal */}

      <Modal
        open={openUpdateModal}
        onClose={handleCloseUpdateModal}
        aria-labelledby="update-doctor-modal"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: {
              xs: "92%",
              sm: "600px",
              md: "700px",
            },
            maxHeight: "90vh",
            overflowY: "auto",
            bgcolor: "background.paper",
            borderRadius: "12px",
            boxShadow: 24,
            outline: "none",
          }}
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-border">
            <div>
              <h2
                id="update-doctor-modal"
                className="text-lg font-semibold text-foreground"
              >
                Update receptionist
              </h2>

              <p className="text-sm text-muted-foreground mt-1">
                Edit the doctor's details.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCloseUpdateModal}
              className="p-2 rounded-lg hover:bg-muted transition"
            >
              <X size={20} className="text-muted-foreground cursor-pointer" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmitUpdate}>
            <div className="p-6 space-y-5">

              {/* Basic Information */}
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-4">
                  Basic Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="">

                    <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">name</label>
                    <input
                      id='name'
                      required
                      label="name"
                      name="name"
                      value={updateForm.name}
                      onChange={handleUpdateChange}
                      size="small"
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />

                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">email</label>
                    <input
                      id="email"
                      required
                      type="email"
                      label="Email Address"
                      name="email"
                      value={updateForm.email}
                      onChange={handleUpdateChange}
                      size="small"
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"

                    />
                  </div>

                  <div >
                    <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-1.5">phone</label>

                    <input
                      required
                      type="text"
                      label="phone"
                      name="phone"
                      value={updateForm.phone}
                      onChange={handleUpdateChange}
                      size="small"
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>


                  <div>

                    <label htmlFor="shift" className="block text-sm font-medium text-foreground mb-1.5">shift</label>


                    <TextField
                      select
                      fullWidth
                      required
                      label="Shift"
                      name="shift"
                      value={
                        receptionistForm.shift
                      }
                      onChange={
                        handleReceptionistChange
                      }
                      size="small"
                      sx={{
                        minWidth: 140,
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "8px",
                          fontSize: "13px",
                          borderColor: "#e5e7ea",
                          backgroundColor: "#fff",
                        },
                        "& .MuiSelect-select": {
                          padding: "8px 12px",
                        },
                      }}
                    >

                      {shifts.map(
                        (shift) => (

                          <MenuItem
                            key={shift}
                            value={shift}

                          >

                            <span className="flex items-center gap-2">
                              {shift}
                            </span>
                          </MenuItem>

                        )
                      )}

                    </TextField>
                  </div>
                </div>
              </div>


            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-muted/20">
              <button
                type="button"
                onClick={handleCloseUpdateModal}
                className="cursor-pointer h-10 px-4 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="cursor-pointer h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition"
              >
                Update Receptionist
              </button>
            </div>
          </form>
        </Box>
      </Modal>





    </div>
  );
};


/* =========================================================
   STAT CARD
========================================================= */

const StatCard = ({
  title,
  value,
  icon: Icon,
}) => {

  return (

    <div className="bg-card border border-border rounded-xl p-5">

      <div className="flex items-start justify-between">


        <div>

          <p className="text-sm text-muted-foreground">
            {title}
          </p>


          <p className="text-2xl font-semibold text-foreground mt-2">
            {value}
          </p>

        </div>


        <div className="w-10 h-10 rounded-lg bg-secondary text-primary flex items-center justify-center">

          <Icon size={20} />

        </div>


      </div>

    </div>
  );
};


/* =========================================================
   STATUS BADGE
========================================================= */

const StatusBadge = ({
  status,
}) => {

  const styles = {

    active:
      "bg-green-100 text-green-700",

    inactive:
      "bg-red-100 text-red-700",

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


/* =========================================================
   GET INITIALS
========================================================= */

const getInitials = (name) => {

  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

};


export default Receptionists;
