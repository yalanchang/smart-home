import { Request, Response, NextFunction } from 'express';
import pool from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { Room } from '../types';

export const getRooms = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [rows] = await pool.query(`
      SELECT r.*, COUNT(d.id) AS device_count
      FROM rooms r LEFT JOIN devices d ON r.id = d.room_id
      GROUP BY r.id ORDER BY r.floor, r.id
    `);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
};

export const getRoom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [rows] = await pool.query('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
    const rooms = rows as Room[];
    if (!rooms.length) throw new AppError('找不到該房間', 404);
    const [devices] = await pool.query(
      `SELECT d.*, dt.name AS type_name, dt.icon AS type_icon, dt.category AS type_category
       FROM devices d JOIN device_types dt ON d.device_type_id = dt.id
       WHERE d.room_id = ?`, [req.params.id]
    );
    res.json({ success: true, data: { ...rooms[0], devices } });
  } catch (err) { next(err); }
};

export const createRoom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, icon = 'home', floor = 1 } = req.body;
    if (!name) throw new AppError('房間名稱為必填', 400);
    const [result] = await pool.query('INSERT INTO rooms (name, icon, floor) VALUES (?,?,?)', [name, icon, floor]);
    res.status(201).json({ success: true, data: { id: (result as { insertId: number }).insertId }, message: '房間新增成功' });
  } catch (err) { next(err); }
};

export const updateRoom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [rows] = await pool.query('SELECT id FROM rooms WHERE id = ?', [req.params.id]);
    if (!(rows as Room[]).length) throw new AppError('找不到該房間', 404);
    const { name, icon, floor } = req.body;
    await pool.query('UPDATE rooms SET name=COALESCE(?,name), icon=COALESCE(?,icon), floor=COALESCE(?,floor) WHERE id=?', [name, icon, floor, req.params.id]);
    res.json({ success: true, message: '房間更新成功' });
  } catch (err) { next(err); }
};

export const deleteRoom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [rows] = await pool.query('SELECT id FROM rooms WHERE id = ?', [req.params.id]);
    if (!(rows as Room[]).length) throw new AppError('找不到該房間', 404);
    await pool.query('DELETE FROM rooms WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: '房間刪除成功' });
  } catch (err) { next(err); }
};