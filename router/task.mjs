import express from "express";
import * as taskController from "../controller/task.mjs";
import { body } from "express-validator"; // 괄호가 없으면 export default를 가져옴. {필수}
import { validate } from "../middleware/validator.mjs";
import { isAuth } from "../middleware/auth.mjs";

const router = express.Router();

// 에러 나면 validator.ms로 넘김
// 다 끝나면 validate로 가서 결과를 받아온다
// 그게 validPost에 저장됨
const validatePost = [
  body("title")
    .trim()
    .isLength({ min: 2 })
    .withMessage("제목 최소 2자 이상 입력"),
  body("description")
    .trim()
    .isLength({ min: 4 })
    .withMessage("내용 최소 4자 이상 입력"),
  validate,
];

// 업무 쓰기
// http://127.0.0.1:8080/task
// validatePost를 거쳐서 통과한 애만 넘어감
router.post("/", isAuth, validatePost, taskController.createTask);

// 전체 업무 최신순으로 가져오기
// http://127.0.0.1:8080/task
// 콜백으로 함수를 실행하는 것이 아닌 주소 주기
router.get("/", isAuth, taskController.getTasks);

// id에 대한 업무 가져오기
// http://127.0.0.1:8080/task/693f6a5ecc4d8a9eef5648bf
router.get("/:id", isAuth, taskController.getTask);

// 업무 수정하기
// http://127.0.0.1:8080/task/693f6a5ecc4d8a9eef5648bf
router.put("/:id", isAuth, validatePost, taskController.updateTask);

// 업무 삭제하기
// http://127.0.0.1:8080/task/693f6bd073f4bab616a00fa7
router.delete("/:id", isAuth, taskController.deleteTask);

export default router;
