import { Request, Response, NextFunction } from 'express';
import pool from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { Device, DeviceSettings, ApiResponse } from '../types';

// GET /api/devices
export const getDevices = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { room_id, category, status, is_on } = req.query;
    let query = `
      SELECT d.*, r.name AS room_name, r.icon AS room_icon,
             dt.name AS type_name, dt.category AS type_category,
             dt.icon AS type_icon, dt.capabilities
      FROM devices d
      LEFT JOIN rooms r ON d.room_id = r.id
      JOIN device_types dt ON d.device_type_id = dt.id
      WHERE 1=1
    `;
    const params: unknown[] = [];
    if (room_id) { query += ' AND d.room_id = ?'; params.push(room_id); }
    if (category) { query += ' AND dt.category = ?'; params.push(category); }
    if (status) { query += ' AND d.status = ?'; params.push(status); }
    if (is_on !== undefined) { query += ' AND d.is_on = ?'; params.push(is_on === 'true'); }
    query += ' ORDER BY d.room_id, d.id';

    const [rows] = await pool.query(query, params);
    const devices = (rows as Device[]).map(d => ({
      ...d,
      settings: typeof d.settings === 'string' ? JSON.parse(d.settings) : d.settings,
      capabilities: typeof d.capabilities === 'string' ? JSON.parse(d.capabilities as unknown as string) : d.capabilities,
      is_on: Boolean(d.is_on),
    }));
    res.json({ success: true, data: devices } as ApiResponse<Device[]>);
  } catch (err) { next(err); }
};

// GET /api/devices/:id
export const getDevice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [rows] = await pool.query(
      `SELECT d.*, r.name AS room_name, r.icon AS room_icon,
              dt.name AS type_name, dt.category AS type_category,
              dt.icon AS type_icon, dt.capabilities
       FROM devices d
       LEFT JOIN rooms r ON d.room_id = r.id
       JOIN device_types dt ON d.device_type_id = dt.id
       WHERE d.id = ?`,
      [req.params.id]
    );
    const devices = rows as Device[];
    if (!devices.length) throw new AppError('找不到該設備', 404);
    const device = {
      ...devices[0],
      settings: typeof devices[0].settings === 'string' ? JSON.parse(devices[0].settings as unknown as string) : devices[0].settings,
      capabilities: typeof devices[0].capabilities === 'string' ? JSON.parse(devices[0].capabilities as unknown as string) : devices[0].capabilities,
      is_on: Boolean(devices[0].is_on),
    };
    res.json({ success: true, data: device });
  } catch (err) { next(err); }
};

// POST /api/devices
export const createDevice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, room_id, device_type_id, ip_address, mac_address, settings = {} } = req.body;
    if (!name || !device_type_id) throw new AppError('name 和 device_type_id 為必填', 400);
    const [result] = await pool.query(
      'INSERT INTO devices (name, room_id, device_type_id, ip_address, mac_address, settings) VALUES (?,?,?,?,?,?)',
      [name, room_id || null, device_type_id, ip_address || null, mac_address || null, JSON.stringify(settings)]
    );
    const insertId = (result as { insertId: number }).insertId;
    res.status(201).json({ success: true, data: { id: insertId }, message: '設備新增成功' });
  } catch (err) { next(err); }
};

// PUT /api/devices/:id
export const updateDevice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, room_id, ip_address, mac_address, settings } = req.body;
    const [rows] = await pool.query('SELECT id FROM devices WHERE id = ?', [req.params.id]);
    if (!(rows as Device[]).length) throw new AppError('找不到該設備', 404);

    await pool.query(
      'UPDATE devices SET name=COALESCE(?,name), room_id=COALESCE(?,room_id), ip_address=COALESCE(?,ip_address), mac_address=COALESCE(?,mac_address), settings=COALESCE(?,settings) WHERE id=?',
      [name, room_id, ip_address, mac_address, settings ? JSON.stringify(settings) : null, req.params.id]
    );
    res.json({ success: true, message: '設備更新成功' });
  } catch (err) { next(err); }
};

// DELETE /api/devices/:id
export const deleteDevice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [rows] = await pool.query('SELECT id FROM devices WHERE id = ?', [req.params.id]);
    if (!(rows as Device[]).length) throw new AppError('找不到該設備', 404);
    await pool.query('DELETE FROM devices WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: '設備刪除成功' });
  } catch (err) { next(err); }
};

// PATCH /api/devices/:id/toggle
export const toggleDevice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [rows] = await pool.query('SELECT id, is_on, name FROM devices WHERE id = ?', [req.params.id]);
    const devices = rows as Device[];
    if (!devices.length) throw new AppError('找不到該設備', 404);
    const newState = !devices[0].is_on;
    await pool.query('UPDATE devices SET is_on = ? WHERE id = ?', [newState, req.params.id]);
    await pool.query(
      'INSERT INTO device_logs (device_id, action, old_value, new_value) VALUES (?,?,?,?)',
      [req.params.id, newState ? 'turn_on' : 'turn_off', JSON.stringify({ is_on: devices[0].is_on }), JSON.stringify({ is_on: newState })]
    );
    res.json({ success: true, data: { is_on: newState }, message: `設備已${newState ? '開啟' : '關閉'}` });
  } catch (err) { next(err); }
};

// PATCH /api/devices/:id/settings
export const updateDeviceSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [rows] = await pool.query('SELECT id, settings FROM devices WHERE id = ?', [req.params.id]);
    const devices = rows as Device[];
    if (!devices.length) throw new AppError('找不到該設備', 404);
    const oldSettings: DeviceSettings = typeof devices[0].settings === 'string' ? JSON.parse(devices[0].settings as unknown as string) : devices[0].settings;
    const newSettings: DeviceSettings = { ...oldSettings, ...req.body };
    await pool.query('UPDATE devices SET settings = ? WHERE id = ?', [JSON.stringify(newSettings), req.params.id]);
    await pool.query(
      'INSERT INTO device_logs (device_id, action, old_value, new_value) VALUES (?,?,?,?)',
      [req.params.id, 'update_settings', JSON.stringify(oldSettings), JSON.stringify(newSettings)]
    );
    res.json({ success: true, data: newSettings, message: '設備設定已更新' });
  } catch (err) { next(err); }
};

// GET /api/devices/:id/logs
export const getDeviceLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const offset = (page - 1) * limit;
    const [countRows] = await pool.query('SELECT COUNT(*) as total FROM device_logs WHERE device_id = ?', [req.params.id]);
    const total = (countRows as { total: number }[])[0]?.total ?? 0;    const [rows] = await pool.query('SELECT * FROM device_logs WHERE device_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?', [req.params.id, limit, offset]);
    res.json({
      success: true, data: rows,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
    });
  } catch (err) { next(err); }
};