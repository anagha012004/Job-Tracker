import { Router, Request, Response } from 'express';
import Application from '../models/Application';
import { auth, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all applications for user
router.get('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    const applications = await Application.find({ userId: req.userId }).sort({ date: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

// Create application
router.post('/', auth, async (req: AuthRequest, res: Response) => {
  try {
    const application = new Application({ ...req.body, userId: req.userId });
    await application.save();
    res.status(201).json(application);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create application' });
  }
});

// Update application
router.put('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    );
    res.json(application);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update application' });
  }
});

// Delete application
router.delete('/:id', auth, async (req: AuthRequest, res: Response) => {
  try {
    await Application.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ message: 'Application deleted' });
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete application' });
  }
});

export default router;