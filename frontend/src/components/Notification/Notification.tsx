import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import type { NotificationProps } from "../../types";

export default function Notification({ message, type }: NotificationProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    gsap.fromTo(ref.current, { opacity: 0 }, { opacity: 1, duration: 0.125 });
  }, []);

  const notification = (
    <p ref={ref} role="alert" data-type={type}>
      {message}
    </p>
  );
  const container = document.getElementById("notifications");

  return container ? createPortal(notification, container) : notification;
}
