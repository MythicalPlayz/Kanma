import mongoose from 'mongoose';

const staffActiveRolesSchema = new mongoose.Schema({
    staffAccountId: { type: String, ref: 'StaffAccount', required: true },
    roleCode: { type: String, ref: 'StaffRole', required: true },
}, {
    timestamps: true,
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

staffActiveRolesSchema.virtual('staffAccount', {
    ref: 'StaffAccount',
    localField: 'staffAccountId',
    foreignField: '_id',
    justOne: true,
});

staffActiveRolesSchema.virtual('role', {
    ref: 'StaffRole',
    localField: 'roleCode',
    foreignField: 'role',
    justOne: true,
});

const StaffActiveRoles = mongoose.model('StaffActiveRoles', staffActiveRolesSchema);

export default StaffActiveRoles;