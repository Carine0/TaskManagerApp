import { User } from "./User";
import { Task } from "./Task";

User.hasMany(Task, { foreignKey: "userId", onDelete: "CASCADE" });
Task.belongsTo(User, { foreignKey: "userId" });

export { User, Task };