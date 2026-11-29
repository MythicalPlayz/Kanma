const StaffRoles = [
    "ALL",
    "MANAGE_USERS",
    "MANAGE_CINEMAS",
    "MANAGE_MOVIES",
    "MANAGE_SHOWTIMES",
    "MANAGE_SCREENS",
    "KIOSK",
    "MANAGE_PROMOTIONS",
    "MANAGE_SNACKS",
]

import mongoose from "mongoose";

const staffRolesSchema = new mongoose.Schema({
    role: {
        type: String,
        enum: StaffRoles,
        required: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
});

const StaffRole = mongoose.model("StaffRole", staffRolesSchema);

export default StaffRole;