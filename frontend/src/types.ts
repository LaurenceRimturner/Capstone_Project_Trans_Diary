import type { ReactNode } from "react";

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

export type HeaderProps = {
  onLogout?: () => void;
};

export type FadeInProps = {
  selector: string;
  className?: string;
  children: ReactNode;
};

export type AlertMessage = {
  message: string;
  type: "success" | "error";
};

export type NotificationProps = AlertMessage;
