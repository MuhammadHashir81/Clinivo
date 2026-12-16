import bcrypt from "bcryptjs";
import { User } from "../models/user.schema.js";
import { userAccessToken, userRefreshToken } from "../utils/Generate_Token.js";
import { cookieOptions } from "../utils/Generate_Token.js";
import { DoctorFormSchema } from "../validations/DoctorFormValidation.js";
import { Doctor } from "../models/doctor.schema.js";
import { Clinic } from "../models/clinic.schema.js";
import mongoose from "mongoose";
import { Receptionist } from "../models/receptionist.schema.js";


// create staff
export const createStaff = async (req, res) => {
    try {
        const { userId } = req;


        const {
            name,
            email,
            password,
            phone,
            specialization,
            experience,
            role,
            consultationFee,
            bio,
            shift
        } = req.body;


        console.log(req.body)
        // Find the clinic owned by the logged-in admin
        const clinic = await Clinic.findOne({
            ownerId: userId
        });

        if (!clinic) {
            return res.status(400).json({
                error: "Please create a clinic before creating a doctor"
            });
        }


        const existingUser = await User.findOne({
            email: email
        });

        if (existingUser) {
            return res.status(400).json({
                error: "This email is already registered"
            });
        }

        // Create a NEW User for this clinic
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: role

        });


        let staff;


        if (role === "doctor") {
            staff = await Doctor.create({
                userId: user._id,
                clinicId: clinic._id,
                phone,
                specialization,
                experience,
                consultationFee,
                bio
            });
        }




        // Create Receptionist
        if (role === "receptionist") {
            staff = await Receptionist.create({
                userId: user._id,
                clinicId: clinic._id,
                phone,
                shift
            });
        }

        return res.status(201).json({
            success: `${role} created`,
            staff
        });



    } catch (error) {
        console.log(error);

        return res.status(500).json({
            error: error.message
        });
    }
};


// login staff
export const loginStaff = async (req, res) => {

    try {
        const { email, password, role } = req.body;

        // Find staff
        const staff = await User.findOne({
            email,
            role
        });

        if (!staff) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        // Compare password
        const isPasswordMatch = await bcrypt.compare(
            password,
            staff.password
        );

        if (!isPasswordMatch) {
            return res.status(401).json({
                error: "Invalid password"
            });
        }



        let staffDetails;

        if (staff.role === 'doctor') {
            staffDetails = await Doctor.findOne({
                userId: staff._id,
            })
        }
        else {
            staffDetails = await Receptionist.findOne({
                userId: staff._id
            })
        }


        if (!staffDetails) {
            return res.status(403).json({
                error: "this account is not associated with a clinic"
            });
        }


        console.log('this is staff id ',staff._id)

        // Generate tokens
        const accessToken = userAccessToken(
            staff._id,
            staff.role
        );



        const refreshToken = userRefreshToken(
            staff._id
        );

        // Store tokens in cookies
        res.cookie(
            "accessToken",
            accessToken,
            {
                ...cookieOptions,
                maxAge: 15 * 60 * 1000
            }
        );

        res.cookie(
            "refreshToken",
            refreshToken,
            cookieOptions
        );

        return res.status(200).json({
            success: "login successfully",
            user: {
                id: staff._id,
                name: staff.name,
                email: staff.email,
                role: staff.role
            }
        });

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            error: error.message
        });
    }
};



// get all doctors - paginated
export const getAllDoctors = async (req, res) => {
    try {
        const { userId, role } = req;

        console.log('api calling....')

        // Resolve the clinic from the authenticated account, never from request data.
        let clinicId;

        if (role === "admin") {
            const clinic = await Clinic.findOne({ ownerId: userId }).select("_id");
            clinicId = clinic?._id;


        } else if (role === "receptionist") {
            const receptionist = await Receptionist.findOne({ userId }).select("clinicId");
            clinicId = receptionist?.clinicId;
        } else {
            return res.status(403).json({ error: "Only admins and receptionists can view clinic doctors" });
        }

        if (!clinicId) {
            return res.status(404).json({ error: "No clinic is associated with this account" });
        }

        const page = Number(req.query.page) || 1;
        const limit = Math.min(Number(req.query.limit) || 10, 100);
        const skip = (page - 1) * limit;

        const search = req.query.search || "";

        const result = await Doctor.aggregate([
            {
                $match: {
                    clinicId: new mongoose.Types.ObjectId(clinicId)
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "userId",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: "$user"
            },
            ...(search
                ? [
                    {
                        $match: {
                            $or: [
                                {
                                    "user.name": {
                                        $regex: search,
                                        $options: "i"
                                    }
                                },
                                {
                                    "user.email": {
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
                    doctors: [
                        { $sort: { createdAt: -1 } },
                        { $skip: skip },
                        { $limit: limit },
                        {
                            $project: {
                                _id: "$user._id",
                                name: "$user.name",
                                email: "$user.email",
                                phone: "$phone",
                                consultationFee: "$consultationFee",
                                specialization: "$specialization",
                                experience: "$experience",
                                availability: { $ifNull: ["$availability", "off"] },
                                date: "$user.createdAt"
                            }
                        }
                    ],

                    total: [
                        {
                            $count: "count"
                        }
                    ]
                }
            }
        ]);

        const doctors = result[0]?.doctors || [];
        const totalDoctors = result[0]?.total[0]?.count || 0;
        const totalPages = Math.ceil(totalDoctors / limit);





        return res.status(200).json({
            doctors,
            totalDoctors,
            totalPages
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            error: error.message
        });
    }
};



// get all doctors - no pagination
export const getDoctorStats = async (req, res) => {
    try {
        const { userId, role } = req;

        let clinicId;

        if (role === "admin") {
            const clinic = await Clinic.findOne({
                ownerId: userId
            }).select("_id");

            clinicId = clinic?._id;
        }
        else if (role === "receptionist") {
            const receptionist = await Receptionist.findOne({
                userId
            }).select("clinicId");

            clinicId = receptionist?.clinicId;
        }
        else {
            return res.status(403).json({
                error: "Unauthorized"
            });
        }

        if (!clinicId) {
            return res.status(404).json({
                error: "Clinic not found"
            });
        }

        const stats = await Doctor.aggregate([
            {
                $match: {
                    clinicId: new mongoose.Types.ObjectId(clinicId)
                }
            },
            {
                $group: {
                    _id: null,

                    totalDoctors: {
                        $sum: 1
                    },

                    activeDoctors: {
                        $sum: {
                            $cond: [
                                { $eq: ["$availability", "available"] },
                                1,
                                0
                            ]
                        }
                    },

                    inactiveDoctors: {
                        $sum: {
                            $cond: [
                                {
                                    $in: [
                                        "$availability",
                                        ["off", "on leave", "break"]
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalDoctors: 1,
                    activeDoctors: 1,
                    inactiveDoctors: 1
                }
            }
        ]);

        return res.status(200).json({
            stats: stats[0] || {
                totalDoctors: 0,
                activeDoctors: 0,
                inactiveDoctors: 0
            }
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            error: error.message
        });
    }
};



// get all receptionists - no pagination
export const getReceptionistsStats = async (req, res) => {

    const { userId } = req
    try {
        const receptionist = await Clinic.findOne({ ownerId: userId })
        const clinicId = receptionist._id

        const result = await Receptionist.aggregate([
            {
                $match: {
                    clinicId: new mongoose.Types.ObjectId(clinicId)
                },


            },
            {
                $group: {
                    _id: null,
                    totalReceptionists: {
                        $sum: 1
                    },

                    activeReceptionists: {

                        $sum: {
                            $cond: [
                                { $eq: ["$status", "active"] },
                                1,
                                0
                            ]
                        }


                    },

                    inactiveReceptionists: {

                        $sum: {
                            $cond: [
                                { $eq: ["$status", "inactive"] },
                                1,
                                0
                            ]
                        }
                    }

                },
            },
            {
                $project: {
                    _id: 0,
                    totalReceptionists: 1,
                    activeReceptionists: 1,
                    inactiveReceptionists: 1
                }
            }
        ])

        const stats = result[0] || {
            totalReceptionists: 0,
            activeReceptionist: 0,
            inactiveReceptionist: 0,
        }





        res.status(200).json({ stats: stats })
    } catch (error) {
        console.log(error)

    }
}



// get all receptionists - paginated
export const getAllReceptionists = async (req, res) => {
    try {
        const { userId } = req

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const search = req.query.search || "";

        const result = await Clinic.aggregate([
            {
                $match: {
                    ownerId: new mongoose.Types.ObjectId(userId)
                },
            },
            {
                $lookup: {
                    from: 'receptionists',
                    localField: '_id',
                    foreignField: 'clinicId',
                    as: 'receptionistDetails'

                }
            },


            {
                $unwind: "$receptionistDetails"
            },


            {
                $lookup: {
                    from: "users",
                    localField: "receptionistDetails.userId",
                    foreignField: "_id",
                    as: "receptionists"
                }
            },


            {
                $unwind: "$receptionists"
            },


            ...(search
                ? [
                    {
                        $match: {
                            $or: [
                                {
                                    "receptionists.name": {
                                        $regex: search,
                                        $options: "i"
                                    }
                                },
                                {
                                    "receptionists.email": {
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
                    receptionists: [
                        {
                            $project: {
                                _id: "$receptionists._id",
                                name: "$receptionists.name",
                                email: "$receptionists.email",
                                date: "$receptionists.createdAt",
                                phone: "$receptionistDetails.phone",
                                shift: "$receptionistDetails.shift",
                                status:"$receptionistDetails.status",
                            }
                        },

                        {
                            $skip: skip
                        },

                        {
                            $limit: limit
                        }
                    ],

                    total: [
                        {
                            $count: "count"
                        }
                    ]
                }
            }

        ])


        const receptionists = result[0]?.receptionists || [];

        const totalReceptionists = result[0]?.total[0]?.count || 0;

        const totalPages = Math.ceil(totalReceptionists / limit);


        return res.status(200).json({
            receptionists,
            totalReceptionists,
            totalPages
        })


    } catch (error) {
        console.log(error)
        res.status(500).json({ error: error })

    }
}



// update staff
export const updateStaff = async (req, res) => {
    try {
        const { userId } = req
        const { staffId } = req.params

        const {
            name,
            email,
            password,
            phone,
            specialization,
            experience,
            consultationFee,
            bio,
            shift
        } = req.body;


        const clinic = await Clinic.findOne({
            ownerId: userId
        });

        if (!clinic) {
            return res.status(400).json({ error: 'clinic does not exist' })
        }

        let staffDetails = await Doctor.findOne({
            userId: staffId,
            clinicId: clinic._id
        })

        let role = "doctor"

        if (!staffDetails) {

            staffDetails = await Receptionist.findOne({
                userId: staffId,
                clinicId: clinic._id
            });
            role = "receptionist";

        }

        if (!staffDetails) {
            return res.status(404).json({
                error: "Staff member not found in your clinic"
            });
        }

        const user = await User.findById(staffId);

        if (!user) {
            return res.status(404).json({ error: "User account not found" });
        }

        if (name) {
            user.name = name.trim();
        }

        if (email) {
            const existingUser = await User.findOne({
                email: email.toLowerCase().trim(),
                _id: { $ne: staffId }
            });

            if (existingUser) {
                return res.status(400).json({
                    error: "This email is already registered"
                });
            }

            user.email = email.toLowerCase().trim();
        }

        if (password) {
            user.password = await bcrypt.hash(password, 10)
        }

        await user.save()

        // ----- Update role-specific fields -----
        if (role === "doctor") {
            if (phone !== undefined) staffDetails.phone = phone;
            if (specialization !== undefined) staffDetails.specialization = specialization;
            if (experience !== undefined) staffDetails.experience = experience;
            if (consultationFee !== undefined) staffDetails.consultationFee = consultationFee;
            if (bio !== undefined) staffDetails.bio = bio;
        }

        else {
            if (phone !== undefined) staffDetails.phone = phone;
            if (shift !== undefined) staffDetails.shift = shift;
        }


        await staffDetails.save()

        return res.status(200).json({
            success: `${role} updated successfully`,
            staff: staffDetails
        });


    } catch (error) {
        return res.status(500).json({ error: error.message })

    }
}



// delete staff
export const deleteStaff = async (req, res) => {
    try {
        const { userId } = req
        const { staffId } = req.params


        const clinic = await Clinic.findOne({
            ownerId: userId
        });

        if (!clinic) {
            return res.status(400).json({ error: 'clinic does not exist' })
        }


        let staffDetails = await Doctor.findOne({
            userId: staffId,
            clinicId: clinic._id
        })

        let role = "doctor"


        if (!staffDetails) {

            staffDetails = await Receptionist.findOne({
                userId: staffId,
                clinicId: clinic._id
            });
            role = "receptionist";

        }

        await staffDetails.deleteOne()

        const user = await User.findByIdAndDelete(staffId)

        if (!user) {
            return res.status(404).json({ error: "User account not found" });
        }

        return res.status(200).json({
            success: `${role} deleted successfully`
        });


    } catch (error) {
        console.log(error)
        return res.status(500).json({ error: error.message })

    }
}



//  get single receptionist
export const getReceptionist = async (req, res) => {

    const { userId } = req
    console.log(userId)


    try {
        const receptionist = await User.findById(userId).select('name email role')
        console.log(receptionist)


        if (!receptionist) {
            return res.status(404).json({
                error: "Receptionist not found"
            });
        }

        res.status(200).json({
            name: receptionist.name,
            email: receptionist.email,
            role: receptionist.role
        })



    } catch (error) {
        console.log(error)
    }
}


