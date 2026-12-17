import {Router} from "express";
import { getAllAppointments, getTodayAppointments, getDoctor, updateDoctorStatus, createPrescription } from "../controllers/doctor.controller.js";
import { verifyUser } from "../middleware/AuthMiddleware.js";

export const doctorRouter = Router();

doctorRouter.patch("/update-status/:id", verifyUser, updateDoctorStatus);
doctorRouter.get('/get/all/appointments', verifyUser, getAllAppointments)
doctorRouter.get('/get/today/appointments', verifyUser, getTodayAppointments)
doctorRouter.get('/get',verifyUser,getDoctor)
doctorRouter.post('/create-prescription', verifyUser, createPrescription)
