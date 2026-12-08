export type CreateEntryInput = {
  title: string;
  text: string;
  date: string;
};

export type Entry = {
  id: string;
  title: string;
  text: string;
  date: string;
};

export type FormProps = {
  onSaved?: () => void;
};

export type OverviewProps = {
  onNew: () => void;
};
