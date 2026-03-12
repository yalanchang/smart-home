import { Router } from 'express';
import pool from '../config/database';
import { getDashboard } from '../controllers/dashboardController';
import { getRooms, getRoom, createRoom, updateRoom, deleteRoom } from '../controllers/roomController';
import {
  getDevices, getDevice, createDevice, updateDevice, deleteDevice,
  toggleDevice, updateDeviceSettings, getDeviceLogs
} from '../controllers/deviceController';
import {
  getScenes, createScene, updateScene, deleteScene, activateScene,
  getAutomations, createAutomation, updateAutomation, deleteAutomation,
  getAlerts, markAlertRead, deleteAlert,
} from '../controllers/sceneController';

const router = Router();

// Dashboard
router.get('/dashboard', getDashboard);

// Device Types
router.get('/device-types', async (_req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM device_types ORDER BY category, id');
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
});

// Rooms
router.get('/rooms', getRooms);
router.get('/rooms/:id', getRoom);
router.post('/rooms', createRoom);
router.put('/rooms/:id', updateRoom);
router.delete('/rooms/:id', deleteRoom);

// Devices
router.get('/devices', getDevices);
router.get('/devices/:id', getDevice);
router.post('/devices', createDevice);
router.put('/devices/:id', updateDevice);
router.delete('/devices/:id', deleteDevice);
router.patch('/devices/:id/toggle', toggleDevice);
router.patch('/devices/:id/settings', updateDeviceSettings);
router.get('/devices/:id/logs', getDeviceLogs);

// Scenes
router.get('/scenes', getScenes);
router.post('/scenes', createScene);
router.put('/scenes/:id', updateScene);
router.delete('/scenes/:id', deleteScene);
router.post('/scenes/:id/activate', activateScene);

// Automations
router.get('/automations', getAutomations);
router.post('/automations', createAutomation);
router.put('/automations/:id', updateAutomation);
router.delete('/automations/:id', deleteAutomation);

// Alerts
router.get('/alerts', getAlerts);
router.patch('/alerts/:id/read', markAlertRead);
router.delete('/alerts/:id', deleteAlert);

export default router;