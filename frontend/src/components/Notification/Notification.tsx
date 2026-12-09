import { createPortal } from "react-dom";
import type { NotificationProps } from "../../types";

export default function Notification({ message, type }: NotificationProps) {
  const notification = (
    <p role="alert" data-type={type}>
      {message}
    </p>
  );
  const container = document.getElementById("notifications");

  return container ? createPortal(notification, container) : notification;
}
