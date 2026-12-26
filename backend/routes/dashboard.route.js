import { Router } from "express";
import { verifyUser } from "../middleware/AuthMiddleware.js";
import { getAdminAppointments, getMostActiveDoctors } from "../controllers/dashboard.controller.js";

export const dashboardRouter = Router();

dashboardRouter.get("/get-stats", verifyUser, getAdminAppointments);
dashboardRouter.get('/get-active-doctors', verifyUser, getMostActiveDoctors)