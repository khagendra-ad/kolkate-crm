import { Router } from 'express';
import { authService } from './auth.service';

const router = Router();

router.post('/register', async (req, res) => {
    try {
        const { email, password, displayName } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }
        const result = await authService.register(email, password, displayName);
        res.status(201).json(result);
    } catch (error: any) {
        if (error.message === 'User already exists') {
            return res.status(409).json({ error: error.message });
        }
        res.status(500).json({ error: error.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        res.status(200).json(result);
    } catch (error: any) {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

export const authRoutes = router;
