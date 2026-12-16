import { Router } from "express";
import { updateAppointmentStatus } from "../controllers/appointment.controller.js";
import { verifyUser } from "../middleware/AuthMiddleware.js";

export const appointmentRouter = Router()

appointmentRouter.patch('/update-status', verifyUser, updateAppointmentStatus)

