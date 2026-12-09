import type { NotificationProps } from "../../types";

export default function Notification({ message, type }: NotificationProps) {
  return (
    <p role="alert" data-type={type}>
      {message}
    </p>
  );
}
