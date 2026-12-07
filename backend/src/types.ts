export type EntryDoc = {
  owner: string;
  title: string;
  text: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
};

export type Entry = {
  id: string;
  title: string;
  text: string;
  date: string;
};
