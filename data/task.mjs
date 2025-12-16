import mongoose from "mongoose";
import { useVirtualId } from "../db/database.mjs";
import * as UserRepository from "./auth.mjs";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },

    status: {
      type: String,
      required: true,
      enum: ["TODO", "IN_PROGRESS", "DONE"],
      default: "TODO",
    },

    priority: {
      type: String,
      required: true,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "MEDIUM",
    },

    assignee: { type: String, required: true },

    creator: { type: String, required: true },
    creatorName: { type: String, required: false },
    creatorUrl: { type: String, required: false },

    dueDate: { type: Date, required: false },
  },
  { timestamps: true, versionKey: false }
);

useVirtualId(taskSchema);
const Task = mongoose.model("Task", taskSchema);

// 포스트를 작성
export async function create(content, creator) {
  return UserRepository.findById(creator).then(async (user) => {
    // assignee should store the assignee's display name.
    let assigneeName = content.assignee;
    if (content.assignee) {
      // try to resolve if assignee was provided as a username
      const assigneeUser = await UserRepository.findByUserid(content.assignee);
      if (assigneeUser) {
        assigneeName = assigneeUser.name;
      }
    }
    return new Task({
      title: content.title,
      description: content.description,
      status: content.status,
      priority: content.priority,
      assignee: assigneeName,
      dueDate: content.dueDate,
      creator: user.username,
      creatorName: user.name,
      creatorUrl: user.url,
    }).save();
  });
}

// 모든 포스트를 리턴 (필터링 지원)
export async function getAll(filters = {}) {
  const query = {};

  if (filters.status) {
    query.status = filters.status;
  }
  if (filters.priority) {
    query.priority = filters.priority;
  }
  if (filters.assignee) {
    query.assignee = filters.assignee;
  }
  if (filters.creator) {
    query.creator = filters.creator;
  }

  return Task.find(query).sort({ createdAt: -1 });
}

// 사용자 아이디(userid)에 대한 포스트를 리턴
export async function getAllByUserid(userid) {
  return Task.find({ creator: userid }).sort({ createdAt: -1 });
}

// 글 번호(id)에 대한 포스트를 리턴
export async function getById(id) {
  return Task.findById(id);
}

// 포스트를 변경
export async function update(id, updateData) {
  // 바뀌고 나서의 결과를 리턴
  return Task.findByIdAndUpdate(id, updateData, { returnDocument: "after" });
}

// 포스트를 삭제
export async function remove(id) {
  return Task.findByIdAndDelete(id);
}
