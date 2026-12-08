import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { requireAuth } from "../middleware/auth";
import { entryModel, toEntry } from "../models/Entry";

export const entriesRouter = Router();

entriesRouter.use(requireAuth);

entriesRouter.get("/", async (_request, response) => {
  const owner = response.locals.userId as string;
  const filter = { owner };

  const entries = await entryModel.find(filter).sort({ date: -1, _id: -1 });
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
  const { title, text, date } = request.body ?? {};

  const titleIsValid =
    typeof title === "string" &&
    title.trim() !== "" &&
    title.trim().length <= 100;

  const textIsValid =
    typeof text === "string" &&
    text.trim() !== "" &&
    text.trim().length <= 5000;

  const dateIsValid =
    date === undefined ||
    (typeof date === "string" && !Number.isNaN(new Date(date).getTime()));

  if (!titleIsValid || !textIsValid || !dateIsValid) {
    response.status(400).json({ error: "Invalid entry" });
    return;
  }

  const newEntry = await entryModel.create({ title, text, date, owner });
  response.status(201).json(toEntry(newEntry));
});
