import { Request, Response } from "express";

const healthController = (_req: Request, res: Response) => {
  res.status(200).send("Hello world! Server is running...");
};

export default healthController;
