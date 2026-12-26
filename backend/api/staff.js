import express from "express";
import Session from "../models/Session.js";
import Account from "../models/Account.js";
import StaffAccount from "../models/StaffAccount.js";
import StaffActiveRoles from "../models/StaffActiveRole.js";
import Cinema from "../models/Cinema.js";
import Showtime from "../models/Showtime.js";
import SeatShowTime from "../models/SeatShowTime.js";
import SeatType from "../models/SeatType.js";
import { getIO } from "../socket.js";
import Booking from "../models/Booking.js";

const router = express.Router();


const staffCheck = async (res, token) => {
    // first we get the session from the token
    const session = await Session.findOne({ token: token });

    if (!session) {
        res.status(401).json({ message: 'Invalid session token' });
        return false;
    }

    // check if session is expired
    if (session.expiresAt < new Date()) {
        res.status(401).json({ message: 'Session token has expired' });
        return false;
    }

    // check if account is staff
    const staffAccount = await StaffAccount.findOne({ accountId: session.accountId });

    if (!staffAccount) {
        res.status(403).json({ message: 'Access denied. Not a staff account.' });
        return false;
    }

    // check if staff account is active
    if (!staffAccount.isActive) {
        res.status(403).json({ message: 'Access denied. Staff account is not active.' });
        return false;
    }

    // if we get here, the user is a valid staff member

    return [true, staffAccount];
}

const actionCheck = async (res, staffAccount, requiredActions, assignedCinema = null) => {

    // check if staffAccount has the assigned actions
    const access = (await StaffActiveRoles.find({ staffAccountId: staffAccount._id })).filter(role => requiredActions.includes(role.roleCode) || role.roleCode === 'ALL');

    if (access.length === 0) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return false;
    }

    // if assignedCinema is not null, check if staffAccount has access to that cinema
    if (assignedCinema) {
        const assignedStaffCinema = staffAccount.cinemaId;
        if (assignedStaffCinema !== assignedCinema) {
            res.status(403).json({ message: 'Access denied. Staff account does not have access to this cinema.' });
            return false;
        }
    }

    return true;
}


const checkStaffAndActions = async (res, token, requiredActions, assignedCinema = null) => {

    const [isStaff, staffAccount] = await staffCheck(res, token);

    if (!isStaff) {
        return false;
    }

    const hasActions = await actionCheck(res, staffAccount, requiredActions, assignedCinema);

    if (!hasActions) {
        return false;
    }

    return [true, staffAccount];
}

// We create what we need

// POST /api/staff/login
// log in for staff accounts only
router.post("/login", async (req, res) => {
    // same as normal login but with a couple of new checks
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const account = await Account.findOne({ email: email.toLowerCase().trim() });
        if (!account) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await account.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // check if there is already an active session for this account
        const expiresAtDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); // 3 days from now
        const dateNow = new Date();
        const existingSession = await Session.findOne({
            accountId: account._id,
            expiresAt: { $gt: dateNow } // only consider active sessions
        });
        if (existingSession) {
            // delete the existing session to prevent multiple active sessions
            await Session.deleteOne({ _id: existingSession._id });
        }

        // Generate fresh session valid for 3 days
        const session = await Session.create({
            accountId: account._id,
            expiresAt: expiresAtDate
        });

        // new stuff
        // check if account is staff
        const staffAccount = await StaffAccount.findOne({ accountId: account._id });

        if (!staffAccount) {
            return res.status(403).json({ message: 'Access denied. Not a staff account.' });
        }

        if (!staffAccount.isActive) {
            return res.status(403).json({ message: 'Access denied. Staff account is not active.' });
        }

        res.status(200).json({
            message: 'Staff Login successful',
            token: session.token,
            user: {
                id: account._id,
                FName: account.FName,
                LName: account.LName,
                email: account.email,
                status: account.status,
                type: account.type
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/staff/check
// sees if the session token is valid and if the account is a staff account
router.post("/check", async (req, res) => {
    const { token } = req.body;

    const [isStaff, staffAccount] = await staffCheck(res, token);

    if (!isStaff) {
        return;
    }

    const ExpandedstaffAccount = await StaffAccount.findById(staffAccount._id).populate('account').populate('cinema');

    res.status(200).json({ message: 'Valid staff session', user: ExpandedstaffAccount });
});

// POST /api/staff/access
// gets the actions and cinemas the user has actions in
router.post("/access", async (req, res) => {
    const { token } = req.body;

    const [isStaff, staffAccount] = await staffCheck(res, token);

    if (!isStaff) {
        return;
    }

    const access = await StaffActiveRoles.find({ staffAccountId: staffAccount._id }).populate('role').populate('staffAccount');
    const cinema = await Cinema.findOne({ id: staffAccount.cinemaId }).select('id nameEN');
    const allRoles = access.map(role => role.role.role);
    res.status(200).json({ cinema: cinema, access: allRoles });
});

// POST /api/staff/kiosk
// instead of having mutiple checks and apis we have 1 api that handles everything
// first we check if the user is valid staff
// then we check if he can access kiosk mode and for which cinemas

router.post("/kiosk", async (req, res) => {

    // first step is to check if the user is valid staff
    const { token } = req.body;

    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['KIOSK']);

    // ok so he can access kiosk mode, now we need to check for which cinemas (if none thats all cinemas)
    const cinema = await Cinema.findOne({ id: staffAccount.cinemaId })?.select('id nameEN');

    // ok so get all showtimes avilable for that day
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    let showtimes;
    if (cinema) {
        showtimes = await Showtime.find({ cinemaId: cinema.id, startTime: { $gte: today, $lt: tomorrow } }).sort({ startTime: 1 });
    }
    else {
        showtimes = await Showtime.find({ startTime: { $gte: today, $lt: tomorrow } }).sort({ startTime: 1 });
    }
    // now that it gets the correct showtimes it time to make the return array
    /**
     * {
     * "cinemas": array -> {id,name}
     * "movies": cinId: {movie: {
     *      "movieCover": str
     *      "nameEN": str
     *      "times": array -> {startTime,type.nameEN}
     * }}
     * }
     */
    //


    let arrangedJson = {}

    if (cinema) {
        arrangedJson['cinemas'] = [{ id: cinema.id, name: cinema.nameEN }];
    }
    else {
        const cinemas = await Cinema.find().select("id nameEN").lean();
        arrangedJson['cinemas'] = cinemas.map((cin) => ({
            id: cin.id,
            name: cin.nameEN,
        }));
    }


    for (const cinema of arrangedJson.cinemas) {
        for (const showtime of showtimes) {
            if (!arrangedJson["movies"])
                arrangedJson["movies"] = {};

            if (showtime.cinemaId !== cinema.id)
                continue;

            if (!arrangedJson["movies"][cinema.id])
                arrangedJson["movies"][cinema.id] = {};
            if (!arrangedJson["movies"][cinema.id][showtime.movieId])
                arrangedJson["movies"][cinema.id][showtime.movieId] =
                {
                    movieId: showtime.movieId,
                    movieCover: showtime?.movie?.posterURL ?? null,
                    movieName: showtime?.movie?.titleEN ?? null,
                    times: []
                };

            arrangedJson["movies"][cinema.id][showtime.movieId].times.push({ startTime: showtime.startTime, screen: showtime?.screen?.type?.nameEN, showtimeId: showtime._id });
        }
    }

    res.status(200).json(arrangedJson);
});

// POST /api/staff/loadshowtime
// gets the showtime data for a specific showtime id plus its booked seats
router.post('/loadshowtime', async (req, res) => {

    // it is fine to not have an auth here as it is just info
    const { showtimeId } = req.body;
    if (!showtimeId || showtimeId.trim() === '') {
        return res.status(400).json({ error: 'Showtime ID is required' });
    }
    const showtime = await Showtime.findById(showtimeId).populate('movie').populate('screen');
    if (!showtime) {
        return res.status(404).json({ error: 'Showtime not found' });
    }
    const bookedSeats = await SeatShowTime.find({ showtimeId: String(showtime._id) }).select('seatCode').lean();


    const seatTypes = await SeatType.find().select('nameEN code price seatColor').lean();

    res.status(200).json({ showtime, bookedSeats, seatTypes });
});

// POST /api/staff/bookseats
// books the seats for a specific showtime id
router.post('/bookseats', async (req, res) => {
    const { showtimeId, seats, token, socketId } = req.body;

    // we check if showtime exists and if the seats are available
    const showtime = await Showtime.findById(showtimeId);
    if (!showtime) {
        return res.status(404).json({ message: 'Showtime not found' });
    }

    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['KIOSK'], showtime.cinemaId);

    if (!isStaff) {
        return;
    }

    // check if seats are available
    const bookedSeats = await SeatShowTime.find({ showtimeId: String(showtime._id) }).select('seatCode').lean();
    const bookedSeatCodes = bookedSeats.map(seat => seat.seatCode);
    const availableSeats = seats.filter(seat => !bookedSeatCodes.includes(seat));

    if (availableSeats.length !== seats.length) {
        return res.status(400).json({ message: 'Some seats are not available' });
    }

    // now we book the seats
    const seatDocs = availableSeats.map(seatCode => ({
        showtimeId: String(showtime._id),
        seatCode: seatCode.seatCode,
        seatType: seatCode.seatType,
        // bookedByStaffId: staffAccount._id
    }));
    await SeatShowTime.insertMany(seatDocs);

    const io = getIO();
    const tshowtimeId = String(showtime._id);
    const seatCodes = seatDocs.map((doc) => doc.seatCode).filter(Boolean);

    if (seatCodes.length > 0) {
        io.to(`showtime_${tshowtimeId}`).emit("seats_updated", {
            action: "book",
            showtimeId: tshowtimeId,
            seats: seatCodes,
            socketId,
        });
    }

    let totalPrice = 0;
    for (const seat of seats) {
        const seatTypeText = seat.seatType.toUpperCase();
        const seatType = await SeatType.findOne({ code: seatTypeText });
        if (!seatType) {
            return res.status(400).json({ error: `Seat type ${seat.seatType} not found` });
        }
        totalPrice += seatType.price;
    }

    const newBooking = new Booking({
        showtimeId,
        userId: "Staff: " + staffAccount.accountId,
        seats,
        status: "confirmed",
        price: totalPrice
    });
    await newBooking.save();

    res.status(200).json({ message: 'Seats booked successfully', bookingCode: newBooking.code });
});

// POST /api/staff/getbookingfromcode/:code
// gets the booking data for a specific booking code
router.post('/getbookingfromcode/:code', async (req, res) => {
    const { code } = req.params;
    const { token } = req.body;

    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['KIOSK']);

    if (!isStaff) {
        return;
    }

    if (!code || code.trim() === '') {
        return res.status(400).json({ error: 'Booking code is required' });
    }

    // check if booking exists
    const booking = await Booking.findOne({ code });

    if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
    }

    // check if booking time is within 24 hours of the showtime start time
    const showtime = await Showtime.findById(booking.showtimeId);
    const showtimeStartTime = new Date(showtime.startTime);
    const currentTime = new Date();
    const timeDifference = showtimeStartTime - currentTime;
    const hoursDifference = timeDifference / (1000 * 60 * 60);
    if (hoursDifference > 24) {
        return res.status(400).json({ error: 'Booking is not within 24 hours of the showtime start time' });
    }

    // check also if booking is confirmed
    if (booking.status !== 'confirmed') {
        return res.status(400).json({ error: 'Booking is not confirmed' });
    }

    // check if booking is for the same cinema as the staff account
    const showtimeCinema = await Cinema.findOne({ id: showtime.cinemaId });
    if (staffAccount.cinemaId && showtimeCinema.id !== staffAccount.cinemaId) {
        return res.status(403).json({ error: 'Booking is not for the same cinema as the staff account' });
    }

    res.status(200).json(booking);
});

// POST /api/staff/checkCode
// checks if the booking code is valid
router.post('/checkCode', async (req, res) => {
    const { code, token } = req.body;
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['KIOSK']);

    if (!isStaff) {
        return;
    }

    if (!code || code.trim() === '') {
        return res.status(400).json({ error: 'Booking code is required' });
    }

    // check if booking exists
    const booking = await Booking.findOne({ code });

    if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.status !== 'confirmed') {
        return res.status(400).json({ error: 'Booking is not confirmed' });
    }

    res.status(200).json({ valid: true });
});

export default router;