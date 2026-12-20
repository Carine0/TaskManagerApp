import {
    DataTypes,
    Model,
    InferAttributes,
    InferCreationAttributes,
    CreationOptional,
  } from "sequelize";
  import { sequelize } from "../config/db";
  
  export class Task extends Model<
    InferAttributes<Task>,
    InferCreationAttributes<Task>
  > {
    declare id: CreationOptional<number>;
    declare title: string;
    declare description: CreationOptional<string>;
    declare completed: CreationOptional<boolean>;
    declare userId: number;
  }
  
  Task.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      title: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT, defaultValue: "" },
      completed: { type: DataTypes.BOOLEAN, defaultValue: false },
      userId: { type: DataTypes.INTEGER, allowNull: false },
    },
    { sequelize, tableName: "tasks" }
  );