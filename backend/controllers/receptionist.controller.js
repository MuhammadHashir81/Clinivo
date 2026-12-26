import { Appointment } from "../models/appointment.schema.js";
import { Receptionist } from "../models/receptionist.schema.js";
import { Clinic } from "../models/clinic.schema.js";
import mongoose from "mongoose";



const startOfDay = new Date();
startOfDay.setHours(0, 0, 0, 0);

const endOfDay = new Date();
endOfDay.setHours(23, 59, 59, 999);


// create appointments
const handleAppointment = async (req, res) => {
    try {
        const { userId } = req

        const clinicId = await Receptionist.findOne({ userId }).select('clinicId')

        const { doctorId, name, gender, phone, doctorName, consultationFee } = req.body;

        if(!name){
            return res.status(400).json({error:'patient name is required'})
        }

        if(!gender){
            return res.status(400).json({error:'gender is required'})
        }

        if(!phone){
            return res.status(400).json({error:'phone is required'})
        }

        if(!doctorName){
            return res.status(400).json({error:'doctor is required'})
        }
        
                if(!consultationFee){
            return res.status(400).json({error:'doctor is required'})
        }


        const appointment = await Appointment.create({
            userId,
            clinicId: clinicId.clinicId,
            consultationFee,
            doctorId,
            name,
            gender,
            phone,
            doctorName,
        });

        res.status(201).json({ message: "Appointment booked successfully", appointment });

    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Error booking appointment", error });
    }
}


// get all appointments
const handleGetTodayAppointments = async (req, res) => {
    try {
        const { userId } = req;

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;


        const search = req.query.search || "";

        const result = await Receptionist.aggregate([
            {
                $match: {
                    userId: new mongoose.Types.ObjectId(userId)
                }

            },

            {
                $lookup: {
                    from: "appointments",
                    localField: "clinicId",
                    foreignField: "clinicId",
                    as: 'appointment'
                }
            },



            {
                $unwind: "$appointment"
            },

            {
                $match: {
                    "appointment.createdAt": {
                        $gte: startOfDay,
                        $lte: endOfDay
                    }
                }
            },

            ...(search
                ? [
                    {
                        $match: {
                            $or: [
                                {
                                    "appointment.name": {
                                        $regex: search,
                                        $options: "i"
                                    }
                                },
                                {
                                    "appointment.doctorName": {
                                        $regex: search,
                                        $options: "i"
                                    }
                                }
                            ]
                        }
                    }
                ]
                : []),


            {
                $facet: {
                    appointments: [
                        { $sort: { 'appointment.createdAt': -1 } },
                        { $skip: skip },
                        { $limit: limit },
                        {
                            $project: {
                                _id: "$appointment._id",
                                doctorId: "$appointment.doctorId",
                                clinicId: '$appointment.clinicId',
                                name: "$appointment.name",
                                doctorName: "$appointment.doctorName",
                                phone: "$appointment.phone",
                                gender: "$appointment.gender",
                                status: "$appointment.status",
                                date: "$appointment.createdAt"
                            }
                        }
                    ],

                    total: [
                        {
                            $count: "count"
                        }
                    ],
                }
            }
        ])


        const appointments = result[0]?.appointments
        const totalAppointments = result[0]?.total[0]?.count || 0;
        const totalPages = Math.ceil(totalAppointments / limit);


        const clinic = await Receptionist.findOne({ userId }).select('clinicId');


        const appts = await Appointment.find({
            clinicId: clinic.clinicId,
            createdAt: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });



        res.status(200).json({
            appointments: appointments,
            totalPages,
            totalAppointments,
            appts,
        })

    } catch (error) {
        res.status(500).json({ error: error.message })

    }
}



// get all appointments 
const handleGetAllAppointments = async (req, res) => {

    const { userId, role } = req

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || "";


    let clinicId;

    if (role === 'admin') {
        const clinic = await Clinic.findOne({ ownerId: userId }).select('_id')
        clinicId = clinic._id
    }


    if (role === 'receptionist') {
        const clinic = await Receptionist.findOne({ userId }).select("clinicId");
        clinicId = clinic.clinicId
    }


    const result = await Receptionist.aggregate([

        {
            $match: {
                clinicId: new mongoose.Types.ObjectId(clinicId)
            }
        },


        {
            $lookup: {
                from: "appointments",
                localField: "clinicId",
                foreignField: "clinicId",
                as: "appointment"
            }
        },

        {
            $unwind: "$appointment"
        },

        // Search filter
        ...(search
            ? [{
                $match: {
                    $or: [
                        { "appointment.name": { $regex: search, $options: "i" } },
                        { "appointment.doctorName": { $regex: search, $options: "i" } },
                        { "appointment.phone": { $regex: search, $options: "i" } }
                    ]
                }
            }]
            : []),

        // Status filter
        ...(["waiting", "completed", "cancelled"].includes(req.query.status)
            ? [{
                $match: {
                    "appointment.status": req.query.status
                }
            }]
            : []),

        // Date filter
        ...((req.query.date)
            ? (() => {
                const startOfDate = new Date(`${req.query.date}T00:00:00`);
                const startOfNextDate = new Date(startOfDate);
                startOfNextDate.setDate(startOfNextDate.getDate() + 1);

                return [{
                    $match: {
                        "appointment.createdAt": {
                            $gte: startOfDate,
                            $lt: startOfNextDate
                        }
                    }
                }];
            })()
            : []),

        {
            $facet: {
                appointments: [
                    { $sort: { "appointment.createdAt": -1 } },
                    { $skip: skip },
                    { $limit: limit },
                    {
                        $project: {
                            _id: "$appointment._id",
                            doctorId: "$appointment.doctorId",
                            clinicId: "$appointment.clinicId",
                            name: "$appointment.name",
                            doctorName: "$appointment.doctorName",
                            phone: "$appointment.phone",
                            gender: "$appointment.gender",
                            status: "$appointment.status",
                            date: "$appointment.createdAt"
                        }
                    }
                ],

                totalAppointments: [
                    { $count: "count" }
                ],

                statusCounts: [
                    {
                        $group: {
                            _id: "$appointment.status",
                            count: { $sum: 1 }
                        }
                    }
                ],

            }
        }
    ]);

    const appointments = result[0].appointments
    const totalAppointments = result[0].totalAppointments[0]?.count
    const statusCounts = result[0].statusCounts
    const totalPages = Math.ceil(totalAppointments / limit);



    const clinic = await Receptionist.findOne({ userId }).select('clinicId');




    // const getStatus = await Appointment.find({
    //     clinicId: clinic.clinicId,
    // });


    const getStatus = await Appointment.find({
        clinicId: clinicId
    });

    const totalAppointmentsStat = await Appointment.find({
        clinicId: clinicId
    });

    const waiting = getStatus.filter((s) => s.status === 'waiting')
    const completed = getStatus.filter((s) => s.status === 'completed')
    const cancelled = getStatus.filter((s) => s.status === 'cancelled')

    res.status(200).json({
        appointments,
        totalPages,
        totalAppointmentsStat,
        totalAppointments,
        getStatus,
        completed,
        waiting,
        cancelled
    })
}

// }

// update status
const updateReceptionistStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const validStatuses = ["active", "inactive"];

    if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: "Invalid doctor availability status" });
    }

    try {
        const receptionist = await Receptionist.findOne({ userId: id });

        if (!receptionist) {
            return res.status(404).json({ error: "receptionist not found" });
        }

        receptionist.status = status;
        await receptionist.save();

        return res.json(receptionist);

    } catch (error) {
        return res.status(500).json({ error: "Internal server error" });
    }
};



// delete appointment
const handleDeleteAppointment = async (req, res) => {
    try {



    } catch (error) {

    }
}



export { handleAppointment, handleGetTodayAppointments, handleGetAllAppointments, updateReceptionistStatus, handleDeleteAppointment }
