import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  // Returns WebSocket upgrade instructions.
  // In production, might generate a transient token here if needed.
  res.json({
    status: 'ready_for_ws',
    message: 'Connect to /dev endpoint via WebSocket',
    supportedProtocols: ['flutterlink-v1']
  });
});

export default router;
