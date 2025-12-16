import mongoose from "mongoose";
import { useVirtualId } from "../db/database.mjs";

const commentSchema = new mongoose.Schema(
  {
    taskId: { type: String, required: true },
    writeId: { type: String, required: true },
    content: { type: String, required: true },
  },
  { timestamps: true, versionKey: false }
);

useVirtualId(commentSchema);
const Comment = mongoose.model("Comment", commentSchema);

export async function create({ taskId, content, writeId }) {
  return new Comment({ taskId, content, writeId }).save();
}

export async function getByTaskId(taskId) {
  return Comment.find({ taskId }).sort({ createdAt: 1 });
}

export async function getById(id) {
  return Comment.findById(id);
}

export async function update(id, content) {
  return Comment.findByIdAndUpdate(
    id,
    { content },
    { returnDocument: "after" }
  );
}

export async function remove(id) {
  return Comment.findByIdAndDelete(id);
}

export default Comment;
