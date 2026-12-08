import { Appointment } from "../models/appointment.schema.js";
import { Doctor } from "../models/doctor.schema.js";
import { User } from "../models/user.schema.js";





// get doctor 
const getDoctor = async (req,res) =>{
    const { userId } = req
    try {
        const user = await User.findById(userId) 
        const doctorName = user.name
        
        res.status(200).json({
            doctorName,
            user
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({error})
    }
}


// update doctor status
const updateDoctorStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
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
const getAllAppointments = async (req,res) =>{
    const { userId } = req
    console.log('this is docotor' , userId)
    try {


        const appointments =  await Appointment.find({ doctorId:userId })

        const stats = await Appointment.find({doctorId:userId})

        const waiting = stats.filter((w)=> w.status === 'waiting')
        const completed = stats.filter((w)=> w.status === 'completed')



        return res.status(200).json({
            appointments,
            waiting,
            completed
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({ error })
    }
}



export { updateDoctorStatus, getAllAppointments, getDoctor }



