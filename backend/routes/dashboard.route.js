import { Router } from "express";
import { verifyUser } from "../middleware/AuthMiddleware.js";
import { getAdminAppointments } from "../controllers/dashboard.controller.js";

export const dashboardRouter = Router();

dashboardRouter.get("/get-stats", verifyUser, getAdminAppointments);
