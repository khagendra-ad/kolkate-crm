import { Request, Response } from 'express';
import { zohoService } from './zoho.service';
import { logger } from '../../lib/logger';

export const zohoController = {
    async createUser(req: Request, res: Response) {
        try {
            const payload = req.body;
            if (!payload.email || !payload.displayName) {
                return res.status(400).json({ error: 'Missing email or displayName' });
            }
            const result = await zohoService.createOrUpdateUser(payload);
            res.status(200).json({ success: true, data: result });
        } catch (error: any) {
            logger.error('Error creating user', { error });
            res.status(500).json({ error: error.message });
        }
    },

    async createLead(req: Request, res: Response) {
        try {
            const payload = req.body;
            if (!payload.companyName) {
                return res.status(400).json({ error: 'Missing companyName' });
            }
            const result = await zohoService.createOrUpdateLead(payload);
            res.status(200).json({ success: true, data: result });
        } catch (error: any) {
            logger.error('Error creating lead', { error });
            res.status(500).json({ error: error.message });
        }
    },

    async createInteraction(req: Request, res: Response) {
        try {
            const payload = req.body;
            if (!payload.subject || !payload.zohoUserId || !payload.fieldSaleslLeadId) {
                return res.status(400).json({ error: 'Missing subject, fieldSalesUserId, or fieldSaleslLeadId' });
            }
            const result = await zohoService.createInteraction(payload);
            res.status(200).json({ success: true, data: result });
        } catch (error: any) {
            logger.error('Error creating interaction', { error });
            res.status(500).json({ error: error.message });
        }
    }
};
