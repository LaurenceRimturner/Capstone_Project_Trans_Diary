import { LuPencil } from "react-icons/lu";
import DeleteButton from "../DeleteButton/DeleteButton";
import type { ThreeDotMenuProps } from "../../types";

export default function ThreeDotMenu({
  open,
  onToggle,
  onEdit,
  onDelete,
}: ThreeDotMenuProps) {
  return (
    <div className="absolute top-3 right-5 flex items-center rounded-sm bg-surface">
      {open && (
        <>
          <button
            type="button"
            onClick={onEdit}
            aria-label="Bearbeiten"
            title="Bearbeiten"
            className="flex min-h-44 min-w-44 items-center justify-center border-0 bg-transparent px-0 text-text-subtle hover:bg-transparent hover:text-text"
          >
            <LuPencil aria-hidden="true" size={24} />
          </button>
          <DeleteButton onDelete={onDelete} />
        </>
      )}
      <button
        type="button"
        onClick={onToggle}
        className="flex min-h-44 min-w-44 items-center justify-center border-0 bg-transparent px-0 text-lg leading-none text-text-subtle hover:bg-transparent hover:text-text"
      >
        ⋯
      </button>
    </div>
  );
}
