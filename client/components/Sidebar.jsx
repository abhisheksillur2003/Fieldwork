import {
  Armchair,
  Building2,
  Coffee,
  Hammer,
  MapPin,
  PanelsTopLeft,
  SquareKanban,
  UsersRound,
  X,
} from "lucide-react";
import { locations } from "../../shared/workspace.js";
import { Avatar } from "./OrderBoard.jsx";

export const locationIcons = [Building2, Armchair, Coffee, Hammer];
export default function Sidebar({ page, location, navigate, mobile, close }) {
  return (
    <>
      {mobile && (
        <button
          className="scrim"
          onClick={close}
          aria-label="Close navigation"
        />
      )}
      <aside className={"sidebar" + (mobile ? " mobile-open" : "")}>
        <div className="brand">
          <img src="/mark.svg" alt="" width="35" height="35" />
          Fieldwork
          <button
            className="icon-button mobile-only"
            onClick={close}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>
        <div className="studio">
          <div className="studio-icon">
            <PanelsTopLeft size={18} />
          </div>
          <div>
            <strong>Northline Studio</strong>
            <span>Facilities workspace</span>
          </div>
        </div>
        <nav aria-label="Workspace navigation">
          <p className="nav-label">Workspace</p>
          {[
            ["Work orders", SquareKanban],
            ["Team", UsersRound],
          ].map(([name, Icon]) => (
            <button
              key={name}
              className={
                "nav-item " + (page === name && !location ? "active" : "")
              }
              onClick={() => navigate(name)}
            >
              <Icon size={17} />
              {name}
            </button>
          ))}
          <p className="nav-label spaces">Locations</p>
          {locations.map((name, i) => {
            const Icon = locationIcons[i] || MapPin;
            return (
              <button
                key={name}
                className={"nav-item " + (location === name ? "active" : "")}
                onClick={() => navigate("Work orders", name)}
              >
                <Icon size={16} />
                {name}
              </button>
            );
          })}
        </nav>
        <div className="profile">
          <Avatar name="Alex Morgan" />
          <span>
            <strong>Alex Morgan</strong>
            <small>Facilities lead</small>
          </span>
        </div>
      </aside>
    </>
  );
}
