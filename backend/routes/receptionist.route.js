import { Router } from "express";
import { verifyUser } from "../middleware/AuthMiddleware.js";
import { handleAppointment, handleGetAllAppointments, handleGetTodayAppointments, updateReceptionistStatus } from "../controllers/receptionist.controller.js";

export const receptionistRouter = Router()

receptionistRouter.get('/appointment/get/all', verifyUser, handleGetAllAppointments)
receptionistRouter.get('/appointment/get/today', verifyUser, handleGetTodayAppointments)
receptionistRouter.post('/appointment/create',verifyUser, handleAppointment)  
receptionistRouter.patch('/update-status/:id',verifyUser,updateReceptionistStatus)
