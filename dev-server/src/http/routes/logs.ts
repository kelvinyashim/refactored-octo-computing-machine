import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const since = req.query.since ? String(req.query.since) : undefined;
  const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 100;

  // TODO: Fetch from Log Store
  res.json({
    logs: [],
    nextCursor: null
  });
});

export default router;
