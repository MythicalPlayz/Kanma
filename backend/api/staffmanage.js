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
import Screen from "../models/Screen.js";
import ScreenType from "../models/ScreenType.js";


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
    }, { after: true });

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

// 4. Screen, Screen Type, SeatType

// SeatType CRUD operations

// GET /api/manage/seat-types
// Get all seat types
router.get('/seat-types', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SCREENS']);

    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const seatTypes = await SeatType.find();
    res.json(seatTypes);
});

// POST /api/manage/seat-types
// Create a new seat type
router.post('/seat-types', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SCREENS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { code, nameAR, nameEN, price, seatColor } = req.body;

    const newSeatType = new SeatType({
        code,
        nameAR,
        nameEN,
        price,
        seatColor,
    });

    await newSeatType.save();
    res.status(201).json(newSeatType);
});

// PUT /api/manage/seat-types/:id
// Update a seat type by ID
router.put('/seat-types/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SCREENS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { id } = req.params;
    const { nameAR, nameEN, price, seatColor } = req.body;

    const updatedSeatType = await SeatType.findByIdAndUpdate(id, {
        nameAR,
        nameEN,
        price,
        seatColor,
    }, { after: true });

    if (!updatedSeatType) {
        res.status(404).json({ message: 'Seat type not found.' });
        return;
    }

    res.json(updatedSeatType);
});

// DELETE /api/manage/seat-types/:id
// Delete a seat type by ID
router.delete('/seat-types/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SCREENS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { id } = req.params;

    const deletedSeatType = await SeatType.findByIdAndDelete(id);
    if (!deletedSeatType) {
        res.status(404).json({ message: 'Seat type not found.' });
        return;
    }

    res.json({ message: 'Seat type deleted successfully.' });
});

// ScreenType CRUD operations

// GET /api/manage/screen-types
// Get all screen types
router.get('/screen-types', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SCREENS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }
    const screenTypes = await ScreenType.find();
    res.json(screenTypes);
});

// POST /api/manage/screen-types
// Create a new screen type
router.post('/screen-types', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SCREENS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }
    const { code, nameEN, nameAR } = req.body;
    const newScreenType = new ScreenType({
        code,
        nameEN,
        nameAR,
    });
    await newScreenType.save();
    res.status(201).json(newScreenType);
});

// PUT /api/manage/screen-types/:id
// Update a screen type by ID
router.put('/screen-types/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SCREENS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { id } = req.params;
    const { nameEN, nameAR } = req.body;

    const updatedScreenType = await ScreenType.findByIdAndUpdate(id, {
        nameEN,
        nameAR,
    }, { after: true });
    if (!updatedScreenType) {
        res.status(404).json({ message: 'Screen type not found.' });
        return;
    }
    res.json(updatedScreenType);
});

// DELETE /api/manage/screen-types/:id
// Delete a screen type by ID
router.delete('/screen-types/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SCREENS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { id } = req.params;

    const deletedScreenType = await ScreenType.findByIdAndDelete(id);
    if (!deletedScreenType) {
        res.status(404).json({ message: 'Screen type not found.' });
        return;
    }

    res.json({ message: 'Screen type deleted successfully.' });
});

// Screen CRUD operations
// this would be different as it would have account restricted to what cinema they are assigned to if

// GET /api/manage/screens
// Get all screens & cinema(s) assigned to the staff account
router.get('/screens', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SCREENS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const assignedCinema = staffAccount.cinemaId;

    const screens = assignedCinema ? await Screen.find({ cinemaId: assignedCinema }) : await Screen.find();

    const cinemas = assignedCinema ? await Cinema.find({ id: assignedCinema }) : await Cinema.find();

    res.json({ screens, cinemas });
});

// POST /api/manage/screens
// Create a new screen
// check if the staff account has access to the cinema they are trying to create the screen for
router.post('/screens', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SCREENS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }

    const { code, cinemaId, screenType, nameEN, nameAR, seatLayout } = req.body;

    const assignedCinema = staffAccount.cinemaId;

    if (assignedCinema && assignedCinema !== cinemaId) {
        res.status(403).json({ message: 'Access denied. Staff account does not have access to this cinema.' });
        return;
    }

    const newScreen = new Screen({
        code,
        cinemaId,
        screenType,
        nameEN,
        nameAR,
        seatLayout,
    });

    await newScreen.save();
    res.status(201).json(newScreen);
});

// PUT /api/manage/screens/:id
// Update a screen by ID
// again check if the staff account has access to the cinema they are trying to update the screen for
router.put('/screens/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SCREENS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }
    const assignedCinema = staffAccount.cinemaId;

    const { id } = req.params;
    const { screenType, nameEN, nameAR, seatLayout } = req.body;

    if (assignedCinema && assignedCinema !== cinemaId) {
        res.status(403).json({ message: 'Access denied. Staff account does not have access to this cinema.' });
        return;
    }

    const updatedScreen = await Screen.findByIdAndUpdate(id, {
        screenType,
        nameEN,
        nameAR,
        seatLayout,
    }, { after: true });

    res.json(updatedScreen);
});

// DELETE /api/manage/screens/:id
// Delete a screen by ID
// check if the staff account has access to the cinema they are trying to delete the screen for
router.delete('/screens/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const [isStaff, staffAccount] = await checkStaffAndActions(res, token, ['MANAGE_SCREENS']);
    if (!isStaff) {
        res.status(403).json({ message: 'Access denied. Staff account does not have the required actions.' });
        return;
    }
    const assignedCinema = staffAccount.cinemaId;
    const { id } = req.params;

    const screenToDelete = await Screen.findById(id);

    if (!screenToDelete) {
        res.status(404).json({ message: 'Screen not found.' });
        return;
    }

    if (assignedCinema && assignedCinema !== screenToDelete.cinemaId) {
        res.status(403).json({ message: 'Access denied. Staff account does not have access to this cinema.' });
        return;
    }

    await Screen.findByIdAndDelete(id);
    res.json({ message: 'Screen deleted successfully.' });
});

export default router;