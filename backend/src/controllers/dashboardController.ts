import { Request, Response, NextFunction } from 'express';
import pool from '../config/database';
import { DashboardStats } from '../types';

export const getDashboard = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const [[stats]] = await pool.query(`
      SELECT
        COUNT(*) AS total_devices,
        SUM(status = 'online') AS online_devices,
        SUM(status = 'online' AND is_on = TRUE) AS active_devices,
        SUM(status = 'offline') AS offline_devices,
        SUM(status = 'error') AS error_devices
      FROM devices
    `) as [DashboardStats[][], unknown];

        const [alertRows] = await pool.query(`SELECT COUNT(*) AS unread_alerts FROM alerts WHERE is_read = FALSE`);
        const unread_alerts = (alertRows as { unread_alerts: number }[])[0]?.unread_alerts ?? 0; 
        const [roomRows] = await pool.query(`SELECT COUNT(*) AS total_rooms FROM rooms`);
        const total_rooms = (roomRows as { total_rooms: number }[])[0]?.total_rooms ?? 0;        const [autoRows] = await pool.query(`SELECT COUNT(*) AS active_automations FROM automations WHERE is_active = TRUE`);
        const active_automations = (autoRows as { active_automations: number }[])[0]?.active_automations ?? 0;

        const [energyRows] = await pool.query(`SELECT COALESCE(SUM(watt_hour), 0) AS energy_today FROM energy_logs WHERE DATE(recorded_at) = CURDATE()`);
        const energy_today = (energyRows as { energy_today: number }[])[0]?.energy_today ?? 0;
        const [recentLogs] = await pool.query(`
      SELECT dl.*, d.name AS device_name FROM device_logs dl
      JOIN devices d ON dl.device_id = d.id ORDER BY dl.created_at DESC LIMIT 10
    `);

        const [alerts] = await pool.query(`
      SELECT a.*, d.name AS device_name FROM alerts a
      LEFT JOIN devices d ON a.device_id = d.id
      WHERE a.is_read = FALSE ORDER BY a.created_at DESC LIMIT 5
    `);

        res.json({
            success: true,
            data: {
                stats: { ...stats, unread_alerts, total_rooms, active_automations, energy_today },
                recent_logs: recentLogs,
                recent_alerts: alerts,
            }
        });
    } catch (err) { next(err); }
};