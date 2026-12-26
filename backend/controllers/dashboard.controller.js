import { Appointment } from "../models/appointment.schema.js";
import { Clinic } from "../models/clinic.schema.js";
import { Doctor } from "../models/doctor.schema.js";

const getDateRange = (filter) => {
    const startDate = new Date();
    const endDate = new Date();

    endDate.setHours(23, 59, 59, 999);

    if (filter === "today") {
        startDate.setHours(0, 0, 0, 0);
    }

    if (filter === "last7days") {
        startDate.setDate(startDate.getDate() - 6);
        startDate.setHours(0, 0, 0, 0);
    }

    if (filter === "last14days") {
        startDate.setDate(startDate.getDate() - 13);
        startDate.setHours(0, 0, 0, 0);
    }

    if (filter === "thismonth") {
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
    }

    if (filter === "lastmonth") {
        // First day of previous month
        startDate.setMonth(startDate.getMonth() - 1, 1);
        startDate.setHours(0, 0, 0, 0);

        // Last day of previous month
        endDate.setDate(0);
        endDate.setHours(23, 59, 59, 999);
    }


    if (filter === 'last3months') {
        startDate.setMonth(startDate.getMonth() - 3, 1)
        startDate.setHours(0, 0, 0, 0)

        endDate.setMonth(endDate.getMonth() + 1, 0);
        endDate.setHours(23, 59, 59, 999);

    }


    if (filter === 'last6months') {
        startDate.setMonth(startDate.getMonth() - 6, 1)
        startDate.setHours(0, 0, 0, 0)

        endDate.setMonth(endDate.getMonth() + 1, 0);
        endDate.setHours(23, 59, 59, 999);


    }

    if (filter === "thisyear") {
        startDate.setMonth(0, 1);   
        startDate.setHours(0, 0, 0, 0);
    }

    if (filter === "lastyear") {
        // January 1 of previous year
        startDate.setFullYear(startDate.getFullYear() - 1, 0, 1);
        startDate.setHours(0, 0, 0, 0);

        // December 31 of previous year
        endDate.setFullYear(endDate.getFullYear() - 1, 11, 31);
        endDate.setHours(23, 59, 59, 999);

    }



    return { startDate, endDate };
};

// get admin appointments
const getAdminAppointments = async (req, res) => {
    try {
        const { userId } = req;

        const filter = req.query.filter || "today";

        const { startDate, endDate } = getDateRange(filter);

        // Find clinic belonging to logged-in admin
        const clinic = await Clinic.findOne({ ownerId: userId });

        if (!clinic) {
            return res.status(404).json({
                success: false,
                message: "Clinic not found"
            });
        }

        // Get appointments using aggregation pipeline
        const result = await Appointment.aggregate([
            {
                $match: {
                    clinicId: clinic._id,
                    createdAt: {
                        $gte: startDate,
                        $lte: endDate
                    }
                }
            },
            {
                $sort: {
                    createdAt: -1
                }
            },


            {
                $facet: {
                    appointments: [
                        {
                            $project: {
                                userId: 1,
                                clinicId: 1,
                                doctorId: 1,
                                name: 1,
                                gender: 1,
                                phone: 1,
                                doctorName: 1,
                                status: 1,
                                createdAt: 1
                            }
                        }
                    ],
                    totalAppointments: [
                        {
                            $count: "count"
                        }
                    ],

                    totalRevenue:[
                        {
                            $group:{
                                _id:null,
                                total:{
                                    $sum:'$consultationFee'
                                }
                            }
                        }
                    ]
                }
            }
            

        ]);

        const appointments = result[0].appointments
        const waiting = appointments.filter(app => app.status === 'waiting')
        const completed = appointments.filter(app => app.status === 'completed')

        return res.status(200).json({
            success: true,
            filter,
            appointments,
            waiting,
            completed,
            // subtotal: result[0].subtotal[0]?.amount ?? 0,
            totalAppointments:
                result[0].totalAppointments[0]?.count || 0,

                totalRevenue: 
                result[0].totalRevenue[0]?.total || 0
                
        });

    } catch (error) {
        console.error("Get Admin Appointments Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



// get most active doctors
const getMostActiveDoctors = async (req, res) => {
    try {
        const userId = req.userId;

        const clinic = await Clinic.findOne({ ownerId: userId });

        if (!clinic) {
            return res.status(404).json({
                success: false,
                message: "Clinic not found"
            });
        }

        const doctors = await Appointment.aggregate([
            {
                $match: {
                    clinicId: clinic._id,
                    status: { $ne: "cancelled" }
                }
            },
            {
                $group: {
                    _id: "$doctorId",
                    totalAppointments: { $sum: 1 }
                }
            },
            {
                $sort: {
                    totalAppointments: -1
                }
            },
            {
                $limit: 5
            },
            {
                $lookup: {
                    from: "doctors",
                    localField: "doctorId",
                    foreignField: "_id",
                    as: "doctor"
                }
            },
            // {
            //     $unwind: "$doctor"
            // },
            // {
            //     $lookup: {
            //         from: "users",
            //         localField: "doctor.userId",
            //         foreignField: "_id",
            //         as: "user"
            //     }
            // },
            // {
            //     $unwind: "$user"
            // },
            // {
            //     $project: {
            //         _id: "$doctor._id",
            //         // name: "$user.name",
            //         // specialization:"$doctor.specialization",
            //         totalAppointments: 1
            //     }
            // }
        ]);

        return res.status(200).json({
            success: true,
            doctors
        });

    } catch (error) {
        console.error("Get Most Active Doctors Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export { getAdminAppointments, getMostActiveDoctors }




