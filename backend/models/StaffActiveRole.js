import mongoose from 'mongoose';
import StaffRole from './StaffRole.js';
import StaffAccount from './StaffAccount.js';

const staffActiveRoleSchema = new mongoose.Schema(
    {
        staffAccountId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'StaffAccount',
            required: true,
        },
        roleCode: {
            type: String,
            ref: 'StaffRole',
            required: true,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

staffActiveRoleSchema.virtual('staffAccount', {
    ref: 'StaffAccount',
    localField: 'staffAccountId',
    foreignField: '_id',
    justOne: true,
});

staffActiveRoleSchema.virtual('role', {
    ref: 'StaffRole',
    localField: 'roleCode',
    foreignField: 'role',
    justOne: true,
});

const StaffActiveRole = mongoose.model('StaffActiveRole', staffActiveRoleSchema);

export default StaffActiveRole;