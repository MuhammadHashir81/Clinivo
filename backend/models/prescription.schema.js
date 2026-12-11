import mongoose from "mongoose";
import { Schema } from "mongoose";

const PrescriptionSchema = new Schema(
    {

        userId:{
         type: mongoose.Schema.Types.ObjectId,
         ref:'Appointment',
         required:true
        },

        doctorId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:'User',
            required:true
        },

        diagnosis: {
            type: String,
        },

        clinicalNotes: {
            type: String
        },

        prescription: [
            {
                name: {
                    type: String,
                    trim: true
                },
                dose: {
                    type: String,
                    trim: true
                },
                duration: {
                    type: String,
                    trim: true
                }

            }
        ]
    }
)


const Prescription = mongoose.model('prescription', PrescriptionSchema)

export {Prescription}