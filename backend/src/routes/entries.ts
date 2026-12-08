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

function isValidEntry(title: unknown, text: unknown, date: unknown) {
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

  return titleIsValid && textIsValid && dateIsValid;
}

entriesRouter.post("/", async (request, response) => {
  const owner = response.locals.userId as string;
  const { title, text, date } = request.body ?? {};

  if (!isValidEntry(title, text, date)) {
    response.status(400).json({ error: "Invalid entry" });
    return;
  }

  const newEntry = await entryModel.create({ title, text, date, owner });
  response.status(201).json(toEntry(newEntry));
});

entriesRouter.put("/:id", async (request, response) => {
  const owner = response.locals.userId as string;
  const { title, text, date } = request.body ?? {};

  if (!isValidObjectId(request.params.id)) {
    response.status(404).json({ error: "Entry not found" });
    return;
  }

  const entry = await entryModel.findById(request.params.id);
  if (!entry) {
    response.status(404).json({ error: "Entry not found" });
    return;
  }

  if (entry.owner !== owner) {
    response.status(403).json({ error: "Forbidden" });
    return;
  }

  if (!isValidEntry(title, text, date)) {
    response.status(400).json({ error: "Invalid entry" });
    return;
  }

  entry.title = title;
  entry.text = text;
  if (date !== undefined) {
    entry.date = date;
  }
  await entry.save();

  response.json(toEntry(entry));
});

entriesRouter.delete("/:id", async (request, response) => {
  const owner = response.locals.userId as string;

  if (!isValidObjectId(request.params.id)) {
    response.status(404).json({ error: "Entry not found" });
    return;
  }

  const entry = await entryModel.findById(request.params.id);
  if (!entry) {
    response.status(404).json({ error: "Entry not found" });
    return;
  }

  if (entry.owner !== owner) {
    response.status(403).json({ error: "Forbidden" });
    return;
  }

  await entry.deleteOne();

  response.status(204).send();
});
