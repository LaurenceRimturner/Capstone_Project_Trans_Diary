type HeaderProps = {
  onLogout?: () => void;
};

export default function Header({ onLogout }: HeaderProps) {
  return (
    <header className="flex h-55 items-center justify-between">
      <div className="flex items-center gap-8">
        <img src="/spira.svg" alt="" className="h-34 w-34" />
        <h1>spira</h1>
      </div>
      {onLogout && <button onClick={onLogout}>Abmelden</button>}
    </header>
  );
}
