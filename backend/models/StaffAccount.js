import mongoose from 'mongoose';
import {ObjectId} from "mongodb";
const staffAccountSchema = new mongoose.Schema(
    {
        accountId: { type: String, ref: 'Account', required: true, unique: true },
        cinemaId: { type: String, ref: 'Cinema', required: true, default: null },
        isActive: { type: Boolean, default: true },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

staffAccountSchema.virtual('account', {
    ref: 'Account',
    localField: 'accountId',
    foreignField: '_id',
    justOne: true,
});

staffAccountSchema.virtual('cinema', {
    ref: 'Cinema',
    localField: 'cinemaId',
    foreignField: 'id',
    justOne: true,
});

const StaffAccount = mongoose.model('StaffAccount', staffAccountSchema);

export default StaffAccount;