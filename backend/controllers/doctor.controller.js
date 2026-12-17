import { Appointment } from "../models/appointment.schema.js";
import { Doctor } from "../models/doctor.schema.js";
import { Prescription } from "../models/prescription.schema.js";
import { User } from "../models/user.schema.js";
import mongoose from "mongoose";



// get doctor 
const getDoctor = async (req, res) => {
    const { userId } = req
    try {

        const user = await User.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(userId)
                }
            },

            {
                $lookup: {
                    from: 'doctors',
                    localField: '_id',
                    foreignField: 'userId',
                    as: 'doctor'
                }
            },
            {
                $unwind: '$doctor'
            },

            {
                $project: {
                    _id: 1,
                    name: 1,
                    availability: '$doctor.availability'
                }
            }



        ])

        res.status(200).json({
            user
        })

    } catch (error) {
        console.log(error)
        res.status(500).json({ error })
    }
}


// update doctor status
const updateDoctorStatus = async (req, res) => {
    
    const { id } = req.params;
    const { status } = req.body;

    console.log('this is status', req.body)

    const validStatuses = ["available", "off", "on leave", "break"];

    if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: "Invalid doctor availability status" });
    }

    try {
        const doctor = await Doctor.findOne({ userId: id });

        if (!doctor) {
            return res.status(404).json({ error: "Doctor not found" });
        }

        doctor.availability = status;
        await doctor.save();

        return res.json(doctor);

    } catch (error) {
        console.log(error)
        return res.status(500).json({ error: "Internal server error" });
    }
};



// get all appointments 
const getAllAppointments = async (req, res) => {

    const { userId } = req

    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search || "";


        const result = await Appointment.aggregate([
            {
                $match: {
                    doctorId: new mongoose.Types.ObjectId(userId)
                }
            },
            ...(search
                ? [{
                    $match: {
                        $or: [
                            { name: { $regex: search, $options: "i" } },
                            { doctorName: { $regex: search, $options: "i" } },
                            { phone: { $regex: search, $options: "i" } }
                        ]
                    }
                }]
                : []),
            // Status filter
            ...(["waiting", "completed", "cancelled"].includes(req.query.status)
                ? [{
                    $match: {
                        status: req.query.status
                    }
                }]
                : []),

            ...((req.query.date)
                ? (() => {
                    const startOfDate = new Date(`${req.query.date}T00:00:00`);
                    const startOfNextDate = new Date(startOfDate);
                    startOfNextDate.setDate(startOfNextDate.getDate() + 1);

                    return [{
                        $match: {
                            createdAt: {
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
                        { $sort: { createdAt: -1 } },
                        { $skip: skip },
                        { $limit: limit },
                        {
                            $project: {
                                _id: 1,
                                doctorId: 1,
                                clinicId: 1,
                                name: 1,
                                doctorName: 1,
                                phone: 1,
                                gender: 1,
                                status: 1,
                                date: "$createdAt"
                            }
                        }
                    ],

                    totalAppointments: [
                        { $count: "count" }
                    ],

                    statusCounts: [
                        {
                            $group: {
                                _id: "$status",
                                count: { $sum: 1 }
                            }
                        }
                    ],

                }
            }

        ])

        const appointments = result[0]?.appointments ?? []
        const stats = await Appointment.find({ doctorId: userId })
        const matchingAppointments = result[0]?.totalAppointments?.[0]?.count ?? 0

        const totalPages = Math.ceil(matchingAppointments / limit)
        const waiting = stats.filter((w) => w.status === 'waiting')
        const completed = stats.filter((w) => w.status === 'completed')

         

        return res.status(200).json({
            appointments,
            waiting,
            completed,
            totalPages,
            totalAppointments: stats,
            matchingAppointments
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({ error })
    }
}


// get today appointments 
const getTodayAppointments = async(req,res) =>{
    try {
        const { userId } = req;

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search || "";

        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(startOfDay);
        endOfDay.setHours(23, 59, 59, 999);

        const result = await Appointment.aggregate([
            {
                $match: {
                    doctorId: new mongoose.Types.ObjectId(userId),
                    createdAt: {
                        $gte: startOfDay,
                        $lte: endOfDay
                    }
                }
            },
            ...(search
                ? [{
                    $match: {
                        $or: [
                            { name: { $regex: search, $options: "i" } },
                            { doctorName: { $regex: search, $options: "i" } },
                            { phone: { $regex: search, $options: "i" } }
                        ]
                    }
                }]
                : []),
            ...(["waiting", "completed"].includes(req.query.status)
                ? [{
                    $match: {
                        status: req.query.status
                    }
                }]
                : []),
            {
                $facet: {
                    appointments: [
                        { $sort: { createdAt: -1 } },
                        { $skip: skip },
                        { $limit: limit },
                        {
                            $project: {
                                _id: 1,
                                doctorId: 1,
                                clinicId: 1,
                                name: 1,
                                doctorName: 1,
                                phone: 1,
                                gender: 1,
                                status: 1,
                                date: "$createdAt"
                            }
                        }
                    ],
                    totalAppointments: [
                        { $count: "count" }
                    ]
                }
            }
        ]);

        const appointments = result[0]?.appointments ?? [];
        const matchingAppointments = result[0]?.totalAppointments?.[0]?.count ?? 0;
        const totalPages = Math.ceil(matchingAppointments / limit);
        const todayAppointments = await Appointment.find({
            doctorId: userId,
            createdAt: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });

        const waiting = todayAppointments.filter((appointment) => appointment.status === "waiting");
        const completed = todayAppointments.filter((appointment) => appointment.status === "completed");

        return res.status(200).json({
            appointments,
            waiting,
            completed,
            totalPages,
            totalAppointments: todayAppointments,
            matchingAppointments
        });

    } catch (error) {
        console.log(error)
        return res.status(500).json({ error })  
    }
}


// create prescription
const createPrescription = async(req,res) =>{
    try {
        const { userId } = req
        const { diagnosis, notes, medicines, patientId } = req.body

        if(!diagnosis || !notes || !medicines){
           return res.status(400).json({error:'all fields are required'})
        }

        const createPrescription = await Prescription.create({
            userId,
            patientId,
            diagnosis, 
            notes,
            medicines
        })


        res.status(201).json({
            success:'prescription created',
            createPrescription
            })
        
    } catch (error) {
        console.log(error)
        res.status(500).json({ error })
    }
}



export { updateDoctorStatus, getAllAppointments, getDoctor, createPrescription, getTodayAppointments }



