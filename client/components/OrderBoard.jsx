import {
  AirVent,
  Armchair,
  Check,
  Circle,
  Clock3,
  ClipboardList,
  Droplets,
  MapPin,
  Monitor,
  Plus,
  Wrench,
  Zap,
  UserRound,
} from "lucide-react";
import { code, statuses, team } from "../../shared/workspace.js";

const categoryIcons = {
  Electrical: Zap,
  Furniture: Armchair,
  Plumbing: Droplets,
  HVAC: AirVent,
  Technology: Monitor,
  General: Wrench,
};
export function Avatar({ name }) {
  const person = team.find((item) => item.name === name);
  return (
    <span
      aria-hidden="true"
      className={"avatar " + (person?.color || "neutral")}
    >
      {name ? (
        name
          .split(" ")
          .map((word) => word[0])
          .join("")
      ) : (
        <UserRound size={12} />
      )}
    </span>
  );
}
export function Priority({ value }) {
  return (
    <span className={"priority " + value.toLowerCase()}>
      <i />
      {value}
    </span>
  );
}
export function Metrics({ orders, ready }) {
  return (
    <div className="metrics">
      {["Total orders", ...statuses].map((title, i) => {
        const Icon = [ClipboardList, Circle, Clock3, Check][i];
        const count = i
          ? orders.filter((order) => order.status === title).length
          : orders.length;
        return (
          <div key={title} className={"metric tone-" + i}>
            <span className="metric-icon">
              <Icon size={19} />
            </span>
            <div>
              <span className="metric-label">{title}</span>
              <strong>{ready ? count : "—"}</strong>
            </div>
          </div>
        );
      })}
    </div>
  );
}
function OrderCard({ order, edit }) {
  const Icon = categoryIcons[order.category] || Wrench;
  return (
    <button className="order-card" onClick={() => edit(order)}>
      <span className="card-meta">
        <span className="order-code">{code(order.number)}</span>
        <span className={"category cat-" + order.category.toLowerCase()}>
          <Icon size={12} />
          {order.category}
        </span>
      </span>
      <strong className="card-title">{order.title}</strong>
      <span className="card-location">
        <MapPin size={13} />
        {order.location}
      </span>
      <span className="card-footer">
        <Priority value={order.priority} />
        <span
          title={order.owner || "Unassigned"}
          aria-label={"Owner: " + (order.owner || "Unassigned")}
        >
          <Avatar name={order.owner} />
        </span>
      </span>
    </button>
  );
}
export function Board({ orders, edit, add }) {
  return (
    <div className="board">
      {statuses.map((status, i) => {
        const items = orders.filter((o) => o.status === status);
        return (
          <section
            className={"column tone-" + (i + 1)}
            key={status}
            aria-label={status + " orders"}
          >
            <header>
              <span className="column-dot" />
              <h3>{status}</h3>
              <span className="count">{items.length}</span>
              <button
                className="icon-button"
                aria-label={"Add order to " + status}
                onClick={() => add(status)}
              >
                <Plus size={16} />
              </button>
            </header>
            {items.map((order) => (
              <OrderCard key={order._id} order={order} edit={edit} />
            ))}
            {!items.length && <p className="column-empty">No orders here</p>}
          </section>
        );
      })}
    </div>
  );
}
export function OrderList({ orders, edit }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {["Work order", "Location", "Status", "Priority", "Owner"].map(
              (h) => (
                <th key={h}>{h}</th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>
                <button className="table-title" onClick={() => edit(o)}>
                  <span className="order-code">{code(o.number)}</span>
                  {o.title}
                </button>
              </td>
              <td>{o.location}</td>
              <td>{o.status}</td>
              <td>
                <Priority value={o.priority} />
              </td>
              <td>{o.owner || "Unassigned"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
