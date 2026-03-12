import { Request, Response, NextFunction } from 'express';
import pool from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { Scene, Automation, Alert } from '../types';

// ─── SCENES ───────────────────────────────────────────────────────────────────

export const getScenes = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const [rows] = await pool.query('SELECT * FROM scenes ORDER BY created_at DESC');
        const scenes = (rows as Scene[]).map(s => ({
            ...s,
            actions: typeof s.actions === 'string' ? JSON.parse(s.actions as unknown as string) : s.actions,
        }));
        res.json({ success: true, data: scenes });
    } catch (err) { next(err); }
};

export const createScene = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { name, icon = 'zap', color = '#6366f1', actions } = req.body;
        if (!name || !actions) throw new AppError('name 和 actions 為必填', 400);
        const [result] = await pool.query('INSERT INTO scenes (name, icon, color, actions) VALUES (?,?,?,?)', [name, icon, color, JSON.stringify(actions)]);
        res.status(201).json({ success: true, data: { id: (result as { insertId: number }).insertId }, message: '場景新增成功' });
    } catch (err) { next(err); }
};

export const updateScene = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const [rows] = await pool.query('SELECT id FROM scenes WHERE id = ?', [req.params.id]);
        if (!(rows as Scene[]).length) throw new AppError('找不到該場景', 404);
        const { name, icon, color, actions } = req.body;
        await pool.query(
            'UPDATE scenes SET name=COALESCE(?,name), icon=COALESCE(?,icon), color=COALESCE(?,color), actions=COALESCE(?,actions) WHERE id=?',
            [name, icon, color, actions ? JSON.stringify(actions) : null, req.params.id]
        );
        res.json({ success: true, message: '場景更新成功' });
    } catch (err) { next(err); }
};

export const deleteScene = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const [rows] = await pool.query('SELECT id FROM scenes WHERE id = ?', [req.params.id]);
        if (!(rows as Scene[]).length) throw new AppError('找不到該場景', 404);
        await pool.query('DELETE FROM scenes WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: '場景刪除成功' });
    } catch (err) { next(err); }
};

export const activateScene = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const [rows] = await pool.query('SELECT * FROM scenes WHERE id = ?', [req.params.id]);
        const scenes = rows as Scene[];
        if (!scenes.length) throw new AppError('找不到該場景', 404);
        const actions = typeof scenes[0].actions === 'string' ? JSON.parse(scenes[0].actions as unknown as string) : scenes[0].actions;
        for (const action of actions) {
            if (action.action === 'turn_on') {
                await pool.query('UPDATE devices SET is_on = TRUE WHERE id = ?', [action.device_id]);
            } else if (action.action === 'turn_off') {
                await pool.query('UPDATE devices SET is_on = FALSE WHERE id = ?', [action.device_id]);
            }
            if (action.settings) {
                const [devRows] = await pool.query('SELECT settings FROM devices WHERE id = ?', [action.device_id]);
                const dev = (devRows as { settings: unknown }[])[0];
                if (dev) {
                    const settingsStr = typeof dev.settings === 'string' ? dev.settings : JSON.stringify(dev.settings ?? {});
                    const merged = { ...JSON.parse(settingsStr), ...action.settings };
                    await pool.query('UPDATE devices SET settings = ? WHERE id = ?', [JSON.stringify(merged), action.device_id]);
                }
            }
            await pool.query('INSERT INTO device_logs (device_id, action, triggered_by) VALUES (?,?,?)', [action.device_id, action.action, 'automation']);
        }
        res.json({ success: true, message: `場景「${scenes[0].name}」已啟動，共執行 ${actions.length} 個動作` });
    } catch (err) { next(err); }
};

// ─── AUTOMATIONS ──────────────────────────────────────────────────────────────

export const getAutomations = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const [rows] = await pool.query('SELECT * FROM automations ORDER BY created_at DESC');
        const automations = (rows as Automation[]).map(a => ({
            ...a,
            is_active: Boolean(a.is_active),
            trigger_config: typeof a.trigger_config === 'string' ? JSON.parse(a.trigger_config as unknown as string) : a.trigger_config,
            conditions: typeof a.conditions === 'string' ? JSON.parse(a.conditions as unknown as string) : a.conditions,
            actions: typeof a.actions === 'string' ? JSON.parse(a.actions as unknown as string) : a.actions,
        }));
        res.json({ success: true, data: automations });
    } catch (err) { next(err); }
};

export const createAutomation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { name, description, trigger_type, trigger_config, conditions = [], actions } = req.body;
        if (!name || !trigger_type || !trigger_config || !actions) throw new AppError('缺少必填欄位', 400);
        const [result] = await pool.query(
            'INSERT INTO automations (name, description, trigger_type, trigger_config, conditions, actions) VALUES (?,?,?,?,?,?)',
            [name, description, trigger_type, JSON.stringify(trigger_config), JSON.stringify(conditions), JSON.stringify(actions)]
        );
        res.status(201).json({ success: true, data: { id: (result as { insertId: number }).insertId }, message: '自動化規則新增成功' });
    } catch (err) { next(err); }
};

export const updateAutomation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const [rows] = await pool.query('SELECT id FROM automations WHERE id = ?', [req.params.id]);
        if (!(rows as Automation[]).length) throw new AppError('找不到該自動化規則', 404);
        const { name, description, is_active, trigger_config, conditions, actions } = req.body;
        await pool.query(
            `UPDATE automations SET
        name=COALESCE(?,name), description=COALESCE(?,description),
        is_active=COALESCE(?,is_active),
        trigger_config=COALESCE(?,trigger_config),
        conditions=COALESCE(?,conditions),
        actions=COALESCE(?,actions)
       WHERE id=?`,
            [name, description, is_active, trigger_config ? JSON.stringify(trigger_config) : null,
                conditions ? JSON.stringify(conditions) : null, actions ? JSON.stringify(actions) : null, req.params.id]
        );
        res.json({ success: true, message: '自動化規則更新成功' });
    } catch (err) { next(err); }
};

export const deleteAutomation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const [rows] = await pool.query('SELECT id FROM automations WHERE id = ?', [req.params.id]);
        if (!(rows as Automation[]).length) throw new AppError('找不到該自動化規則', 404);
        await pool.query('DELETE FROM automations WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: '自動化規則刪除成功' });
    } catch (err) { next(err); }
};

// ─── ALERTS ───────────────────────────────────────────────────────────────────

export const getAlerts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { is_read } = req.query;
        let query = `SELECT a.*, d.name AS device_name FROM alerts a LEFT JOIN devices d ON a.device_id = d.id WHERE 1=1`;
        const params: unknown[] = [];
        if (is_read !== undefined) { query += ' AND a.is_read = ?'; params.push(is_read === 'true'); }
        query += ' ORDER BY a.created_at DESC LIMIT 50';
        const [rows] = await pool.query(query, params);
        const alerts = (rows as Alert[]).map(a => ({ ...a, is_read: Boolean(a.is_read) }));
        res.json({ success: true, data: alerts });
    } catch (err) { next(err); }
};

export const markAlertRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const id = req.params.id === 'all' ? null : req.params.id;
        if (id) {
            await pool.query('UPDATE alerts SET is_read = TRUE WHERE id = ?', [id]);
        } else {
            await pool.query('UPDATE alerts SET is_read = TRUE');
        }
        res.json({ success: true, message: '通知已標記為已讀' });
    } catch (err) { next(err); }
};

export const deleteAlert = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        await pool.query('DELETE FROM alerts WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: '通知已刪除' });
    } catch (err) { next(err); }
};