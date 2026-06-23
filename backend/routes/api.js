const express = require('express');

const { getMasters, getMasterById, createMaster, updateMaster, deleteMaster } = require("../controllers/mastersController");
const { getServices, getServicesById, createService, updateService, deleteService } = require("../controllers/servicesController");
const { getBooking, getBookingById, createBooking, getBookingsByUser, cancelBooking } = require("../controllers/bookingsController");
const { registerUser, loginUser } = require("../controllers/usersController");
const { checkAdmin } = require("../middleware/auth");




const router = express.Router();

router.get('/', (req, res) => {
    res.json({ message: "Router burmalda api" });
});

router.get('/masters', getMasters);
router.get('/masters/:id', getMasterById);
router.post('/masters', checkAdmin, createMaster);
router.put('/masters/:id', checkAdmin, updateMaster);
router.delete('/masters/:id',checkAdmin, deleteMaster);

router.get('/services', getServices);
router.get('/services/:id', getServicesById);
router.post('/services', createService);
router.put('/services/:id', updateService);
router.delete('/services/:id', deleteService);

router.get('/bookings/user/:id', getBookingsByUser);
router.put('/bookings/:id/cancel', cancelBooking);
router.get('/bookings', getBooking);
router.get('/bookings/:id', getBookingById);
router.post('/bookings', createBooking);

router.post('/users/register', registerUser);
router.post('/users/login', loginUser);
module.exports = router;
/*
localhost:3000/api/masters - все 3 мастера
localhost:3000/api/masters?gender=female - только Анна
localhost:3000/api/masters?gender=male - Аркадий и Алексей
localhost:3000/api/masters?limit=2 - только 2 мастера
localhost:3000/api/masters/1 - только Анна
*/