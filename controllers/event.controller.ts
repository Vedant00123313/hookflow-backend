import { Request, Response } from 'express';
const db = require('../models');

//async function postEvents(req: Request, res: Response): Promise<void>

async function postEvents(req: Request, res: Response): Promise<void> {
	const userId = req.user!.id;
	const { eventType, data } = req.body();

	try {
		await db.Event.create({
			userId,
			eventType,
			data,
		});
		res.status(201).json({ message: 'Event Recieved successfully' });
	} catch (error) {
		console.log('postEvents controller error: ', error);
		res.status(500).json('Internal Server Error');
	}
}

export { postEvents };
