import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { requireAuth } from "../middleware/auth";
import { entryModel, toEntry } from "../models/Entry";

export const entriesRouter = Router();

entriesRouter.use(requireAuth);

entriesRouter.get("/", async (_request, response) => {
  const owner = response.locals.userId as string;
  const filter = { owner };

  const entries = await entryModel.find(filter);
  response.json(entries.map(toEntry));
});

entriesRouter.get("/:id", async (request, response) => {
  const userId = response.locals.userId as string;

  if (!isValidObjectId(request.params.id)) {
    response.status(404).json({ error: "Entry not found" });
    return;
  }

  const entry = await entryModel.findById(request.params.id);
  if (!entry) {
    response.status(404).json({ error: "Entry not found" });
    return;
  }

  if (entry.owner !== userId) {
    response.status(403).json({ error: "Forbidden" });
    return;
  }

  response.json(toEntry(entry));
});

entriesRouter.post("/", async (request, response) => {
  const owner = response.locals.userId as string;
  const { title, text, date } = request.body;
  const newEntry = await entryModel.create({ title, text, date, owner });
  response.status(201).json(toEntry(newEntry));
});
