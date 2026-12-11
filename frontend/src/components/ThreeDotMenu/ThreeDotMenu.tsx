import DeleteButton from "../DeleteButton/DeleteButton";
import type { ThreeDotMenuProps } from "../../types";

export default function ThreeDotMenu({
  open,
  onToggle,
  onEdit,
  onDelete,
}: ThreeDotMenuProps) {
  return (
    <div className="absolute top-8 right-13">
      <button
        type="button"
        onClick={onToggle}
        className="min-h-0 border-0 bg-transparent px-5 text-md leading-none text-text-subtle hover:bg-transparent hover:text-text"
      >
        ⋯
      </button>
      {open && (
        <div className="absolute top-full right-0 z-10 mt-5 flex w-233 flex-col items-stretch gap-8 rounded-sm border border-border-strong bg-surface p-8">
          <button type="button" onClick={onEdit}>
            Bearbeiten
          </button>
          <DeleteButton onDelete={onDelete} />
        </div>
      )}
    </div>
  );
}
