import express from "express";
import Session from "../models/Session.js";
import Account from "../models/Account.js";
import StaffAccount from "../models/StaffAccount.js";
import StaffActiveRoles from "../models/StaffActiveRole.js";
import Cinema from "../models/Cinema.js";
import Showtime from "../models/Showtime.js";
import SeatShowTime from "../models/SeatShowTime.js";
import SeatType from "../models/SeatType.js";
import Booking from "../models/Booking.js";
import Poster from "../models/Poster.js";
import Snack from "../models/Snack.js";
import SnackCategory from "../models/SnackCategory.js";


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

// All CRUD OPERATIONS

// 1. POSTERS

// GET /api/manage/posters
// Get all POSTERS
router.get('/posters', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_POSTERS']);

    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const poster = await Poster.find();
    res.json(poster);
});

// POST /api/manage/posters
// Create a new POSTER
router.post('/posters', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_POSTERS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { posterImage, posterAlt, redirectUrl } = req.body;

    const newPoster = new Poster({
        posterImage,
        posterAlt,
        redirectUrl,
    });

    await newPoster.save();
    res.status(201).json(newPoster);
});

// PUT /api/manage/posters/:id
// Update a POSTER by ID
router.put('/posters/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_POSTERS']);

    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { id } = req.params;
    const { posterImage, posterAlt, redirectURL } = req.body;

    const updatedPoster = await Poster.findByIdAndUpdate(id, {
        posterImage,
        posterAlt,
        redirectURL,
    }, { new: true });

    if (!updatedPoster) {
        res.status(404).json({ message: 'Poster not found.' });
        return;
    }

    res.json(updatedPoster);
});

// DELETE /api/manage/posters/:id
// Delete a POSTER by ID
router.delete('/posters/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_POSTERS']);

    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { id } = req.params;

    const deletedPoster = await Poster.findByIdAndDelete(id);

    if (!deletedPoster) {
        res.status(404).json({ message: 'Poster not found.' });
        return;
    }

    res.json({ message: 'Poster deleted successfully.' });
});


// 2. SNACKS & SNACK CATEGORIES

// category CRUD operations

// GET /api/manage/snack-categories
// Get all snack categories
router.get('/snack-categories', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SNACKS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const snackCategories = await SnackCategory.find();
    res.json(snackCategories);
});

// POST /api/manage/snack-categories
// Create a new snack category
router.post('/snack-categories', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SNACKS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const {id, nameEN, nameAR, faIcon } = req.body;

    const newSnackCategory = new SnackCategory({
        id,
        nameEN,
        nameAR,
        faIcon,
    });

    await newSnackCategory.save();
    res.status(201).json(newSnackCategory);
});

// PUT /api/manage/snack-categories/:id
// Update a snack category by ID
router.put('/snack-categories/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SNACKS']);

    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { id } = req.params;
    const { nameEN, nameAR, faIcon } = req.body;

    const updatedSnackCategory = await SnackCategory.findOneAndUpdate({ id: id }, {
        nameEN,
        nameAR,
        faIcon,
    }, {after: true });

    if (!updatedSnackCategory) {
        res.status(404).json({ message: 'Snack category not found.' });
        return;
    }

    res.json(updatedSnackCategory);
});

// DELETE /api/manage/snack-categories/:id
// Delete a snack category by ID
router.delete('/snack-categories/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SNACKS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { id } = req.params;

    const deletedSnackCategory = await SnackCategory.findOneAndDelete({ id: id });

    if (!deletedSnackCategory) {
        res.status(404).json({ message: 'Snack category not found.' });
        return;
    }

    res.json({ message: 'Snack category deleted successfully.' });
});

// snack CRUD operations

// GET /api/manage/snacks
// Get all snacks
router.get('/snacks', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SNACKS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const snacks = await Snack.find();
    res.json(snacks);
});

// POST /api/manage/snacks
// Create a new snack
router.post('/snacks', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SNACKS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { nameEN, nameAR, category, price, image } = req.body;

    const newSnack = new Snack({
        nameEN,
        nameAR,
        category,
        price,
        image,
    });

    await newSnack.save();
    res.status(201).json(newSnack);
});

// PUT /api/manage/snacks/:id
// Update a snack by ID
router.put('/snacks/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SNACKS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { id } = req.params;
    const { nameEN, nameAR, category, price, image } = req.body;

    const updatedSnack = await Snack.findByIdAndUpdate (id, {
        nameEN,
        nameAR,
        category,
        price,
        image,
    }, { after: true });

    if (!updatedSnack) {
        res.status(404).json({ message: 'Snack not found.' });
        return;
    }

    res.json(updatedSnack);
});

// DELETE /api/manage/snacks/:id
// Delete a snack by ID
router.delete('/snacks/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SNACKS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { id } = req.params;

    const deletedSnack = await Snack.findByIdAndDelete(id);

    if (!deletedSnack) {
        res.status(404).json({ message: 'Snack not found.' });
        return;
    }

    res.json({ message: 'Snack deleted successfully.' });
});

// 3. Cinemas

// GET /api/manage/cinemas
// Get all cinemas
router.get('/cinemas', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_CINEMAS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const cinemas = await Cinema.find();
    res.json(cinemas);
});

// POST /api/manage/cinemas
// Create a new cinema
router.post('/cinemas', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_CINEMAS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const {id, nameEN, nameAR, addressEN, addressAR, googleMapsLink, image } = req.body;

    const newCinema = new Cinema({
        id,
        nameEN,
        nameAR,
        addressEN,
        addressAR,
        googleMapsLink,
        image,
    });

    await newCinema.save();
    res.status(201).json(newCinema);
});

// PUT /api/manage/cinemas/:id
// Update a cinema by ID
router.put('/cinemas/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_CINEMAS']);

    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { id } = req.params;
    const { nameEN, nameAR, addressEN, addressAR, googleMapsLink, image } = req.body;

    const updatedCinema = await Cinema.findByIdAndUpdate(id, {
        nameEN,
        nameAR,
        addressEN,
        addressAR,
        googleMapsLink,
        image,
    }, { after: true });

    if (!updatedCinema) {
        res.status(404).json({ message: 'Cinema not found.' });
        return;
    }

    res.json(updatedCinema);
});

// DELETE /api/manage/cinemas/:id
// Delete a cinema by ID
router.delete('/cinemas/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_CINEMAS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { id } = req.params;

    const deletedCinema = await Cinema.findByIdAndDelete(id);
    if (!deletedCinema) {
        res.status(404).json({ message: 'Cinema not found.' });
        return;
    }

    res.json({ message: 'Cinema deleted successfully.' });
});

export default router;