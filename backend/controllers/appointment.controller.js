import { Appointment } from "../models/appointment.schema.js";

const updateAppointmentStatus = async (req, res) => {
    try {
        const { userId } = req;
        const { status,appointmentId } = req.body;

        console.log('running',userId)

        const validStatuses = ["waiting", "completed", "cancelled"];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid appointment status"
            });
        }

        const appointment = await Appointment.findByIdAndUpdate(
            appointmentId,
            { status },
            { returnDocument: 'after' }

        );

        if (!appointment) {
            return res.status(400).json({
                message: "Appointment not found"
            });
        }

        return res.status(200).json({
            message: "Appointment status updated successfully",
            appointment
        });

    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        });
    }
};

export { updateAppointmentStatus };
