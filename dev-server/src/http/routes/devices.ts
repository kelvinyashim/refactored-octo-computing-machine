import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  // TODO: Fetch from Device Store
  res.json({
    devices: []
  });
});

export default router;
